CREATE DATABASE IF NOT EXISTS duemate_db;
USE duemate_db;

-- The usersList table will be created automatically by Sequelize
-- when you run the server for the first time with sequelize.sync()

-- Sample data for testing (optional)
-- INSERT INTO usersList (email, canvasApiKey, school, fullName, scheduleIds, createdAt, updatedAt) VALUES
-- ('john.doe@example.com', 'api_key_123', 'University of Example', 'John Doe', '[]', NOW(), NOW()),
-- ('jane.smith@example.com', 'api_key_456', 'Example College', 'Jane Smith', '["schedule_1", "schedule_2"]', NOW(), NOW());
