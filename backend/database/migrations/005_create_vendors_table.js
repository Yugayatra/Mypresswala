exports.up = function(knex) {
  return knex.schema.createTable('vendors', function(table) {
    table.bigIncrements('id').primary()
    table.string('name', 255).notNullable()
    table.string('phone', 20)
    table.string('email', 255)
    table.text('address')
    table.boolean('active').defaultTo(true)
    table.timestamp('created_at').defaultTo(knex.fn.now())
    
    table.index(['active'])
    table.index(['phone'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('vendors')
}
