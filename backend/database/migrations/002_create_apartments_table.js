exports.up = function(knex) {
  return knex.schema.createTable('apartments', function(table) {
    table.bigIncrements('id').primary()
    table.string('name', 255).notNullable()
    table.text('address')
    table.string('city', 100)
    table.string('pin', 20)
    table.timestamp('created_at').defaultTo(knex.fn.now())
    
    table.index(['city'])
    table.index(['pin'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('apartments')
}
