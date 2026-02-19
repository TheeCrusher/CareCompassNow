const { validationResult } = require('express-validator');
const db = require('../db');

exports.getListings = async (req, res, next) => {
  try {
    const { category_id, type, lat, lng, radius = 50, status = 'open' } = req.query;

    // We build the query dynamically based on which filters were provided.
    // Using parameterized queries ($1, $2, etc.) prevents SQL injection.
    let query = `
      SELECT
        l.*,
        u.full_name    AS poster_name,
        u.avatar_url   AS poster_avatar,
        sc.name        AS category_name,
        sc.icon        AS category_icon
      FROM listings l
      JOIN users u             ON l.user_id     = u.id
      JOIN service_categories sc ON l.category_id = sc.id
      WHERE l.status = $1
    `;
    const params = [status];
    let paramCount = 1;

    if (category_id) {
      paramCount++;
      query += ` AND l.category_id = $${paramCount}`;
      params.push(category_id);
    }

    if (type) {
      paramCount++;
      query += ` AND l.listing_type = $${paramCount}`;
      params.push(type);
    }

    // Location-based search using the earthdistance PostgreSQL extension.
    // ll_to_earth() converts lat/lng to a 3D point on the Earth's surface.
    // earth_box() creates a bounding box around a point at a given radius (in meters).
    // We multiply miles by 1609.34 to convert to meters.
    if (lat && lng) {
      paramCount++;
      const latParam = paramCount;
      paramCount++;
      const lngParam = paramCount;
      paramCount++;
      const radiusParam = paramCount;

      query += `
        AND l.lat IS NOT NULL
        AND l.lng IS NOT NULL
        AND earth_box(ll_to_earth($${latParam}, $${lngParam}), $${radiusParam} * 1609.34)
            @> ll_to_earth(l.lat, l.lng)
      `;
      params.push(parseFloat(lat), parseFloat(lng), parseFloat(radius));

      // Order by distance ascending (closest first) when doing a location search
      query += `
        ORDER BY earth_distance(
          ll_to_earth($${latParam}, $${lngParam}),
          ll_to_earth(l.lat, l.lng)
        )
      `;
    } else {
      query += ' ORDER BY l.created_at DESC';
    }

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

exports.getListingById = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT
         l.*,
         u.full_name  AS poster_name,
         u.avatar_url AS poster_avatar,
         u.bio        AS poster_bio,
         u.city       AS poster_city,
         u.state      AS poster_state,
         sc.name      AS category_name,
         sc.icon      AS category_icon
       FROM listings l
       JOIN users u             ON l.user_id     = u.id
       JOIN service_categories sc ON l.category_id = sc.id
       WHERE l.id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found.' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.createListing = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title, description, category_id, listing_type,
      city, state, zip_code, lat, lng,
      is_remote, budget_min, budget_max, is_volunteer,
    } = req.body;

    // req.user.id comes from the auth middleware — we know who's posting
    const result = await db.query(
      `INSERT INTO listings
         (user_id, category_id, title, description, listing_type,
          city, state, zip_code, lat, lng, is_remote, budget_min, budget_max, is_volunteer)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING *`,
      [
        req.user.id, category_id, title, description, listing_type,
        city || null, state || null, zip_code || null,
        lat || null, lng || null,
        is_remote || false,
        budget_min || null, budget_max || null,
        is_volunteer || false,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.updateListing = async (req, res, next) => {
  try {
    // Confirm the listing exists and belongs to the requesting user
    const check = await db.query(
      'SELECT user_id FROM listings WHERE id = $1',
      [req.params.id]
    );

    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found.' });
    }

    if (check.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'You are not authorized to edit this listing.' });
    }

    const {
      title, description, status, city, state, zip_code,
      lat, lng, is_remote, budget_min, budget_max,
    } = req.body;

    // COALESCE means "use the new value if provided, otherwise keep the existing one"
    // This allows partial updates — clients don't have to send every field
    const result = await db.query(
      `UPDATE listings SET
         title       = COALESCE($1,  title),
         description = COALESCE($2,  description),
         status      = COALESCE($3,  status),
         city        = COALESCE($4,  city),
         state       = COALESCE($5,  state),
         zip_code    = COALESCE($6,  zip_code),
         lat         = COALESCE($7,  lat),
         lng         = COALESCE($8,  lng),
         is_remote   = COALESCE($9,  is_remote),
         budget_min  = COALESCE($10, budget_min),
         budget_max  = COALESCE($11, budget_max),
         updated_at  = NOW()
       WHERE id = $12
       RETURNING *`,
      [title, description, status, city, state, zip_code, lat, lng, is_remote, budget_min, budget_max, req.params.id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.deleteListing = async (req, res, next) => {
  try {
    const check = await db.query(
      'SELECT user_id FROM listings WHERE id = $1',
      [req.params.id]
    );

    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found.' });
    }

    if (check.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'You are not authorized to delete this listing.' });
    }

    await db.query('DELETE FROM listings WHERE id = $1', [req.params.id]);

    // 204 No Content — success, nothing to return
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
