# Registration with optional fields
curl -X POST http://localhost:3000/lms/api/v1/customers/register -H "Content-Type: application/json" -d '{"customer":{"name":"John Doe","email":"uma.chowtipalli@gmail.com","phone":"+91 90357-56939","address":"zxczxczxcx","country":"United States","city":"New York","job_title":"zxczxcxz","tenant_id":"379aa665-0665-4ac7-894c-564cf59acf9a"}}'
Response: {"message":"Customer registered successfully. Please check your email to set your password.","customer":{"id":11,"name":"John Doe","email":"uma.chowtipalli@gmail.com","gender":null,"phone":"+91 90357-56939","address":"zxczxczxcx","country":"United States","city":"New York","zip":null,"job_title":"zxczxcxz","tenant_id":"379aa665-0665-4ac7-894c-564cf59acf9a","status":"inactive","notifications_enabled":true,"two_fa":false,"confirmed":false,"password_set":false,"created_at":"2025-12-12T08:35:09.918Z"}}


# Set Password
curl -X POST http://localhost:3000/lms/api/v1/customers/set_password?token=I2mfQ_RObDmnsQjRhCuDrQ -H "Content-Type: application/json" -d '{"password":"password123","password_confirmation":"password123"}'
Response: {"message":"Password set successfully. You can now login.","customer":{"id":11,"name":"John Updated","email":"uma.chowtipalli@gmail.com","gender":null,"phone":"+91 90357-56939","address":"zxczxczxcx","country":"United States","city":"New York","zip":null,"job_title":"zxczxcxz","tenant_id":"379aa665-0665-4ac7-894c-564cf59acf9a","status":"active","notifications_enabled":true,"two_fa":true,"confirmed":false,"password_set":true,"created_at":"2025-12-12T08:35:09.918Z"}}

# Login
curl -X POST http://localhost:3000/lms/api/v1/customers/login -H "Content-Type: application/json" -d '{"email":"uma.chowtipalli@gmail.com","password":"password123"}'
Response: {"token":"eyJhbGciOiJIUzI1NiJ9.eyJjdXN0b21lcl9pZCI6MTEsImV4cCI6MTc2NTYxNTI5MH0.GY91CfNNh4NA_xotyz-qK4jvCt0c2BfFYFE7lIAWt8I","customer":{"id":11,"name":"John Updated","email":"uma.chowtipalli@gmail.com","gender":null,"phone":"+91 90357-56939","address":"zxczxczxcx","country":"United States","city":"New York","zip":null,"job_title":"zxczxcxz","tenant_id":"379aa665-0665-4ac7-894c-564cf59acf9a","status":"active","notifications_enabled":true,"two_fa":true,"confirmed":false,"password_set":true,"created_at":"2025-12-12T08:35:09.918Z"},"message":"Logged in successfully"}

# Update Two-Factor Authentication
curl -X PATCH http://localhost:3000/lms/api/v1/customers/update_two_fa -H "Content-Type: application/json" -H "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJjdXN0b21lcl9pZCI6MTEsImV4cCI6MTc2NTYxNTI5MH0.GY91CfNNh4NA_xotyz-qK4jvCt0c2BfFYFE7lIAWt8I" -d '{"enabled":true}'
Response: {"customer":{"id":11,"name":"John Updated","email":"uma.chowtipalli@gmail.com","gender":null,"phone":"+91 90357-56939","address":"zxczxczxcx","country":"United States","city":"New York","zip":null,"job_title":"zxczxcxz","tenant_id":"379aa665-0665-4ac7-894c-564cf59acf9a","status":"active","notifications_enabled":true,"two_fa":true,"confirmed":false,"password_set":true,"created_at":"2025-12-12T08:35:09.918Z"},"message":"Two-factor authentication updated successfully"}

# Update Password
curl -X PATCH http://localhost:3000/lms/api/v1/customers/update_password -H "Content-Type: application/json" -H "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJjdXN0b21lcl9pZCI6MTEsImV4cCI6MTc2NTYxNTI5MH0.GY91CfNNh4NA_xotyz-qK4jvCt0c2BfFYFE7lIAWt8I" -d '{"current_password":"password123","password":"newpassword123","password_confirmation":"newpassword123"}'
Response: {"message":"Password updated successfully"}

# Update Two-Factor Authentication
curl -X PATCH http://localhost:3000/lms/api/v1/customers/update_two_fa -H "Content-Type: application/json" -H "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJjdXN0b21lcl9pZCI6MTEsImV4cCI6MTc2NTYxNTI5MH0.GY91CfNNh4NA_xotyz-qK4jvCt0c2BfFYFE7lIAWt8I" -d '{"enabled":true}'
Response: {"customer":{"id":11,"name":"John Updated","email":"uma.chowtipalli@gmail.com","gender":null,"phone":"+91 90357-56939","address":"zxczxczxcx","country":"United States","city":"New York","zip":null,"job_title":"zxczxcxz","tenant_id":"379aa665-0665-4ac7-894c-564cf59acf9a","status":"active","notifications_enabled":true,"two_fa":true,"confirmed":false,"password_set":true,"created_at":"2025-12-12T08:35:09.918Z"},"message":"Two-factor authentication updated successfully"}

# Update Notifications
curl -X PATCH http://localhost:3000/lms/api/v1/customers/update_notifications -H "Content-Type: application/json" -H "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJjdXN0b21lcl9pZCI6MTEsImV4cCI6MTc2NTYxNTI5MH0.GY91CfNNh4NA_xotyz-qK4jvCt0c2BfFYFE7lIAWt8I" -d '{"enabled":true}'
Response: {"customer":{"id":11,"name":"John Updated","email":"uma.chowtipalli@gmail.com","gender":null,"phone":"+91 90357-56939","address":"zxczxczxcx","country":"United States","city":"New York","zip":null,"job_title":"zxczxcxz","tenant_id":"379aa665-0665-4ac7-894c-564cf59acf9a","status":"active","notifications_enabled":true,"two_fa":true,"confirmed":false,"password_set":true,"created_at":"2025-12-12T08:35:09.918Z"},"message":"Notification preferences updated successfully"}

# Update Profile
 curl -X PATCH http://localhost:3000/lms/api/v1/customers/update_profile -H "Content-Type: application/json" -H "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJjdXN0b21lcl9pZCI6MTEsImV4cCI6MTc2NTYxNTI5MH0.GY91CfNNh4NA_xotyz-qK4jvCt0c2BfFYFE7lIAWt8I" -d '{"customer":{"name":"John Updated 2"}}'
Response: {"customer":{"id":11,"name":"John Updated 2","email":"uma.chowtipalli@gmail.com","gender":null,"phone":"+91 90357-56939","address":"zxczxczxcx","country":"United States","city":"New York","zip":null,"job_title":"zxczxcxz","tenant_id":"379aa665-0665-4ac7-894c-564cf59acf9a","status":"active","notifications_enabled":true,"two_fa":true,"confirmed":false,"password_set":true,"created_at":"2025-12-12T08:35:09.918Z"},"message":"Profile updated successfully"}

# Get Profile
curl -X GET http://localhost:3000/lms/api/v1/customers/profile -H "Content-Type: application/json" -H "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJjdXN0b21lcl9pZCI6MTEsImV4cCI6MTc2NTYxNTI5MH0.GY91CfNNh4NA_xotyz-qK4jvCt0c2BfFYFE7lIAWt8I"
Response: {"customer":{"id":11,"name":"John Updated","email":"uma.chowtipalli@gmail.com","gender":null,"phone":"+91 90357-56939","address":"zxczxczxcx","country":"United States","city":"New York","zip":null,"job_title":"zxczxcxz","tenant_id":"379aa665-0665-4ac7-894c-564cf59acf9a","status":"active","notifications_enabled":true,"two_fa":true,"confirmed":false,"password_set":true,"created_at":"2025-12-12T08:35:09.918Z"},"message":"Profile retrieved successfully"}

# Send OTP
curl -X POST http://localhost:3000/lms/api/v1/customers/send_otp -H "Content-Type: application/json" -d '{"email":"uma.chowtipalli@gmail.com"}'
Response: {"message":"OTP has been sent to your email"}

# Verify OTP
curl -X POST http://localhost:3000/lms/api/v1/customers/verify_otp -H "Content-Type: application/json" -d '{"email":"uma.chowtipalli@gmail.com","otp_code":"123456"}'
Response: {"token":"eyJhbGciOiJIUzI1NiJ9.eyJjdXN0b21lcl9pZCI6MTEsImV4cCI6MTc2NTYxNTI5MH0.GY91CfNNh4NA_xotyz-qK4jvCt0c2BfFYFE7lIAWt8I","customer":{"id":11,"name":"John Updated","email":"uma.chowtipalli@gmail.com","gender":null,"phone":"+91 90357-56939","address":"zxczxczxcx","country":"United States","city":"New York","zip":null,"job_title":"zxczxcxz","tenant_id":"379aa665-0665-4ac7-894c-564cf59acf9a","status":"active","notifications_enabled":true,"two_fa":true,"confirmed":false,"password_set":true,"created_at":"2025-12-12T08:35:09.918Z"},"message":"OTP verified successfully"}

# Logout
curl -X POST http://localhost:3000/lms/api/v1/customers/logout -H "Content-Type: application/json" -H "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJjdXN0b21lcl9pZCI6MTEsImV4cCI6MTc2NTYxNTI5MH0.GY91CfNNh4NA_xotyz-qK4jvCt0c2BfFYFE7lIAWt8I"
Response: {"message":"Logged out successfully"}