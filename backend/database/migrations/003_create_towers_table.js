exports.up = function(knex) {
  return knex.schema.createTable('towers', function(table) {
    table.bigIncrements('id').primary()
    table.bigInteger('apartment_id').notNullable()
    table.string('name', 50).notNullable()
    table.integer('floors').defaultTo(0)
    
    table.foreign('apartment_id').references('id').inTable('apartments').onDelete('CASCADE')
    table.index(['apartment_id'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('towers')
}
