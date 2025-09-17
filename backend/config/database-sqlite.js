const knex = require('knex')

// SQLite configuration for development when MySQL is not available
const db = knex({
  client: 'sqlite3',
  connection: {
    filename: './database.sqlite'
  },
  useNullAsDefault: true,
  migrations: {
    directory: './database/migrations'
  },
  seeds: {
    directory: './database/seeds'
  }
})

// Test database connection
db.raw('SELECT 1')
  .then(() => {
    console.log('✅ SQLite database connected successfully')
  })
  .catch((error) => {
    console.error('❌ Database connection failed:', error.message)
    process.exit(1)
  })

module.exports = db
