exports.up = function(knex) {
  return knex.schema.createTable('flats', function(table) {
    table.bigIncrements('id').primary()
    table.bigInteger('apartment_id').notNullable()
    table.bigInteger('tower_id').nullable()
    table.integer('floor')
    table.string('flat_no', 50)
    table.bigInteger('resident_user_id').nullable()
    
    table.foreign('apartment_id').references('id').inTable('apartments').onDelete('CASCADE')
    table.foreign('tower_id').references('id').inTable('towers').onDelete('SET NULL')
    table.foreign('resident_user_id').references('id').inTable('users').onDelete('SET NULL')
    table.index(['apartment_id'])
    table.index(['tower_id'])
    table.index(['resident_user_id'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('flats')
}
