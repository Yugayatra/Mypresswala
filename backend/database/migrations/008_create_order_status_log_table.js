exports.up = function(knex) {
  return knex.schema.createTable('order_status_log', function(table) {
    table.bigIncrements('id').primary()
    table.bigInteger('booking_id').notNullable()
    table.string('old_status', 50).nullable()
    table.string('new_status', 50).nullable()
    table.bigInteger('changed_by').nullable()
    table.string('changed_by_role', 50).nullable()
    table.text('notes').nullable()
    table.timestamp('created_at').defaultTo(knex.fn.now())
    
    table.foreign('booking_id').references('id').inTable('bookings').onDelete('CASCADE')
    table.foreign('changed_by').references('id').inTable('users').onDelete('SET NULL')
    
    table.index(['booking_id'])
    table.index(['created_at'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('order_status_log')
}
