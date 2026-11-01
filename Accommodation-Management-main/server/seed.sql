-- Sample data for the Accommodation Management project.
-- Steps:
-- 1. Create an empty database "accommodation_management"
-- 2. Start the backend once (npm run start:dev). synchronize: true creates all tables.
-- 3. Run this file ONE time in pgAdmin (Query Tool) or with psql.
-- Password of all users = Password@123

-- ---------- Roles ----------
INSERT INTO role ("role_Name") VALUES ('Super Admin'), ('Admin'), ('User');

-- ---------- Pages (modules) ----------
INSERT INTO page (page_name) VALUES
('Dashboard'), ('Companies'), ('Users'), ('Roles'), ('Customers'), ('Accommodations'),
('Locations'), ('Bookings'), ('Accommodation Types'), ('Room Types'), ('Booking Statuses'),
('Payment Methods');

-- ---------- Permissions (actions) ----------
INSERT INTO permission (permission_type) VALUES ('Create'), ('Read'), ('Update'), ('Delete');

-- ---------- Admin role permissions ----------
-- Create, Read, Update, Delete on these pages
INSERT INTO role_page_permission (role_id, page_id, permission_id)
SELECT role.role_id, page.page_id, permission.permission_id
FROM role, page, permission
WHERE role."role_Name" = 'Admin'
AND page.page_name IN ('Users', 'Customers', 'Accommodations', 'Locations', 'Bookings');

-- only Read on these pages
INSERT INTO role_page_permission (role_id, page_id, permission_id)
SELECT role.role_id, page.page_id, permission.permission_id
FROM role, page, permission
WHERE role."role_Name" = 'Admin'
AND permission.permission_type = 'Read'
AND page.page_name IN ('Dashboard', 'Companies', 'Roles', 'Accommodation Types', 'Room Types',
'Booking Statuses', 'Payment Methods');

-- ---------- User role permissions ----------
-- Create, Read, Update, Delete on these pages
INSERT INTO role_page_permission (role_id, page_id, permission_id)
SELECT role.role_id, page.page_id, permission.permission_id
FROM role, page, permission
WHERE role."role_Name" = 'User'
AND page.page_name IN ('Customers', 'Bookings');

-- only Read on these pages
INSERT INTO role_page_permission (role_id, page_id, permission_id)
SELECT role.role_id, page.page_id, permission.permission_id
FROM role, page, permission
WHERE role."role_Name" = 'User'
AND permission.permission_type = 'Read'
AND page.page_name IN ('Dashboard', 'Accommodations', 'Accommodation Types', 'Room Types',
'Booking Statuses', 'Payment Methods');

-- ---------- Master data (same for all companies) ----------
INSERT INTO location (city, state) VALUES
('Ahmedabad', 'Gujarat'), ('Surat', 'Gujarat'), ('Vadodara', 'Gujarat'), ('Mumbai', 'Maharashtra'), ('Goa', 'Goa');

INSERT INTO accommodation_types (name) VALUES ('Hotel'), ('Resort'), ('Apartment'), ('Hostel'), ('Guest House');

INSERT INTO room_types (name) VALUES ('Single Room'), ('Double Room'), ('Deluxe Room'), ('Suite');

INSERT INTO booking_status (name) VALUES ('Pending'), ('Confirmed'), ('Cancelled'), ('Completed');

INSERT INTO payment_methods (name) VALUES ('Cash'), ('Card'), ('Bank Transfer'), ('Online Payment');

-- ---------- Companies ----------
INSERT INTO company (name, address, industry) VALUES
('Sunrise Hotels', 'CG Road, Ahmedabad', 'Hospitality'),
('Green Valley Stays', 'Alkapuri, Vadodara', 'Hospitality'),
('Blue Ocean Resorts', 'Calangute, Goa', 'Tourism');

-- ---------- Users (password = Password@123, saved as bcrypt hash) ----------
INSERT INTO users (name, email, password, is_super_admin) VALUES
('Super Admin', 'superadmin@example.com', '$2b$10$jQPEn0yng.Z20SME3CFybOli4Pp/ou0nPbNah4sx9XGVqHsxJiJzy', true),
('John Carter', 'john@example.com', '$2b$10$jQPEn0yng.Z20SME3CFybOli4Pp/ou0nPbNah4sx9XGVqHsxJiJzy', false),
('David Miller', 'david@example.com', '$2b$10$jQPEn0yng.Z20SME3CFybOli4Pp/ou0nPbNah4sx9XGVqHsxJiJzy', false);

-- ---------- Company + user + role ----------
-- John: Admin in Sunrise Hotels, User in Green Valley Stays, Admin in Blue Ocean Resorts
INSERT INTO company_has_user (company_id, user_id, role_id) VALUES
((SELECT company_id FROM company WHERE name = 'Sunrise Hotels'),
 (SELECT user_id FROM users WHERE email = 'john@example.com'),
 (SELECT role_id FROM role WHERE "role_Name" = 'Admin')),
((SELECT company_id FROM company WHERE name = 'Green Valley Stays'),
 (SELECT user_id FROM users WHERE email = 'john@example.com'),
 (SELECT role_id FROM role WHERE "role_Name" = 'User')),
((SELECT company_id FROM company WHERE name = 'Blue Ocean Resorts'),
 (SELECT user_id FROM users WHERE email = 'john@example.com'),
 (SELECT role_id FROM role WHERE "role_Name" = 'Admin'));

-- David: User in Sunrise Hotels, Admin in Green Valley Stays
INSERT INTO company_has_user (company_id, user_id, role_id) VALUES
((SELECT company_id FROM company WHERE name = 'Sunrise Hotels'),
 (SELECT user_id FROM users WHERE email = 'david@example.com'),
 (SELECT role_id FROM role WHERE "role_Name" = 'User')),
((SELECT company_id FROM company WHERE name = 'Green Valley Stays'),
 (SELECT user_id FROM users WHERE email = 'david@example.com'),
 (SELECT role_id FROM role WHERE "role_Name" = 'Admin'));
