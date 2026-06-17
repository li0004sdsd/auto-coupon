MERGE INTO users (id, username, password, email, role, created_at)
KEY(username)
VALUES (1, 'admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LPVFmMD9jFK', 'admin@autocoupon.com', 'ADMIN', CURRENT_TIMESTAMP);

MERGE INTO coupon_type (id, name, description, discount_type, discount_value, min_order_amount, validity_days, max_uses, active, created_at)
KEY(id)
VALUES
(1, 'Welcome10', '10% off for new users', 'PERCENTAGE', 10.00, 0.00, 30, 1000, true, CURRENT_TIMESTAMP),
(2, 'Fixed5Off', '$5 off orders over $20', 'FIXED', 5.00, 20.00, 14, 500, true, CURRENT_TIMESTAMP);

MERGE INTO distribution_rule (id, name, description, trigger_event, audience_condition, coupon_type_id, active, priority, max_issuances, current_issuances, created_at)
KEY(id)
VALUES
(1, 'New User Welcome', 'Issue welcome coupon on registration', 'USER_REGISTER', '{}', 1, true, 10, -1, 0, CURRENT_TIMESTAMP),
(2, 'Order Threshold', 'Issue fixed coupon after order', 'ORDER_PLACED', '{"minOrders": 1}', 2, true, 5, 1000, 0, CURRENT_TIMESTAMP);

MERGE INTO issued_coupon (id, user_id, coupon_type_id, rule_id, code, status, issued_at, expires_at, used_at, order_amount, discount_amount)
KEY(id)
VALUES
(1, 1, 1, 1, 'SAMPLE-RULE1-USER1-001', 'ACTIVE', CURRENT_TIMESTAMP, DATEADD('DAY', 30, CURRENT_TIMESTAMP), NULL, NULL, NULL),
(2, 1, 2, 2, 'SAMPLE-RULE2-USER1-002', 'USED', CURRENT_TIMESTAMP, DATEADD('DAY', 14, CURRENT_TIMESTAMP), CURRENT_TIMESTAMP, 50.00, 5.00);
