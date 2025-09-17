exports.up = function(knex) {
  return knex.schema.createTable('otp_codes', function(table) {
    table.bigIncrements('id').primary()
    table.string('phone', 20).nullable()
    table.string('email', 255).nullable()
    table.string('otp_hash', 255).notNullable()
    table.timestamp('expires_at').notNullable()
    table.boolean('used').defaultTo(false)
    table.integer('attempts').defaultTo(0)
    table.timestamp('created_at').defaultTo(knex.fn.now())
    
    table.index(['phone'])
    table.index(['email'])
    table.index(['expires_at'])
    table.index(['used'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('otp_codes')
}
