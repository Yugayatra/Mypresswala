exports.up = function(knex) {
  return knex.schema.createTable('booking_items', function(table) {
    table.bigIncrements('id').primary()
    table.bigInteger('booking_id').notNullable()
    table.string('cloth_type', 100).nullable()
    table.integer('count').notNullable().defaultTo(1)
    table.decimal('price_each', 10, 2).defaultTo(0.00)
    table.decimal('total_price', 10, 2).defaultTo(0.00)
    table.text('notes').nullable()
    
    table.foreign('booking_id').references('id').inTable('bookings').onDelete('CASCADE')
    table.index(['booking_id'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('booking_items')
}
