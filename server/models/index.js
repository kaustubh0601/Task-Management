/**
 * Models index file
 * Exports all database models for easy importing
 */

const User = require('./User');
const Task = require('./Task');
const Department = require('./Department');
const { Role, PERMISSIONS } = require('./Role');

module.exports = {
    User,
    Task,
    Department,
    Role,
    PERMISSIONS
};