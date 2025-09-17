exports.up = function(knex) {
  return knex.schema.createTable('bookings', function(table) {
    table.bigIncrements('id').primary()
    table.string('booking_ref', 50).notNullable().unique()
    table.bigInteger('resident_id').notNullable()
    table.bigInteger('vendor_id').nullable()
    table.bigInteger('apartment_id').notNullable()
    table.bigInteger('flat_id').notNullable()
    table.datetime('pickup_slot').nullable()
    table.datetime('delivery_slot').nullable()
    table.enum('priority', ['standard', 'express']).defaultTo('standard')
    table.decimal('total_amount', 10, 2).defaultTo(0.00)
    table.decimal('platform_fee_percent', 5, 2).defaultTo(12.00)
    table.decimal('platform_fee_amount', 10, 2).defaultTo(0.00)
    table.decimal('vendor_amount', 10, 2).defaultTo(0.00)
    table.string('status', 50).defaultTo('created')
    table.enum('payment_status', ['pending', 'paid', 'failed', 'refunded']).defaultTo('pending')
    table.timestamp('created_at').defaultTo(knex.fn.now())
    table.timestamp('updated_at').nullable()
    
    table.foreign('resident_id').references('id').inTable('users')
    table.foreign('vendor_id').references('id').inTable('vendors')
    table.foreign('apartment_id').references('id').inTable('apartments')
    table.foreign('flat_id').references('id').inTable('flats')
    
    table.index(['booking_ref'])
    table.index(['resident_id'])
    table.index(['vendor_id'])
    table.index(['apartment_id'])
    table.index(['status'])
    table.index(['payment_status'])
    table.index(['created_at'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('bookings')
}
