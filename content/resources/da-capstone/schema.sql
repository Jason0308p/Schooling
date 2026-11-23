CREATE TABLE users (user_id INTEGER, eligible INTEGER, device TEXT, channel TEXT);
CREATE TABLE assignments (assignment_id INTEGER, user_id INTEGER, variant TEXT, assigned_day INTEGER);
CREATE TABLE exposures (exposure_id INTEGER, user_id INTEGER, day INTEGER);
CREATE TABLE events (event_id INTEGER, user_id INTEGER, day INTEGER, name TEXT);
CREATE TABLE inquiries (inquiry_id INTEGER, user_id INTEGER, submitted_day INTEGER, reviewed_day INTEGER, status TEXT);
CREATE TABLE orders (order_id INTEGER, user_id INTEGER, day INTEGER, amount REAL, status TEXT);
