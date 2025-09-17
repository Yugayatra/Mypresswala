exports.up = function(knex) {
  return knex.schema.createTable('platform_settings', function(table) {
    table.integer('id').primary().defaultTo(1)
    table.decimal('base_platform_fee_percent', 5, 2).defaultTo(12.00)
    table.decimal('express_platform_fee_percent', 5, 2).defaultTo(24.00)
    table.integer('standard_delivery_hours').defaultTo(48)
    table.integer('express_delivery_hours').defaultTo(24)
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('platform_settings')
}
