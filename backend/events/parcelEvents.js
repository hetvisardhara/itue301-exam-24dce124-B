const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

// Single shared instance used across the app
module.exports = new ParcelEvents();
