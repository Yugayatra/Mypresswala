exports.up = function(knex) {
  return knex.schema.createTable('payments', function(table) {
    table.bigIncrements('id').primary()
    table.bigInteger('booking_id').notNullable()
    table.decimal('amount', 10, 2).notNullable()
    table.string('method', 50).nullable()
    table.string('transaction_id', 255).nullable()
    table.enum('status', ['pending', 'success', 'failed', 'refunded']).defaultTo('pending')
    table.timestamp('created_at').defaultTo(knex.fn.now())
    
    table.foreign('booking_id').references('id').inTable('bookings')
    
    table.index(['booking_id'])
    table.index(['transaction_id'])
    table.index(['status'])
    table.index(['created_at'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('payments')
}
