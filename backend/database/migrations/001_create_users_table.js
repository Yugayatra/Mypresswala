exports.up = function(knex) {
  return knex.schema.createTable('users', function(table) {
    table.bigIncrements('id').primary()
    table.string('phone', 15).notNullable()
    table.string('email', 255)
    table.string('username', 100)
    table.string('password_hash', 255) // optional, use bcrypt
    table.enum('role', ['super_admin', 'apartment_admin', 'vendor', 'resident']).notNullable()
    table.bigInteger('vendor_id').nullable()
    table.bigInteger('apartment_id').nullable()
    table.string('name', 255)
    table.enum('status', ['active', 'inactive', 'suspended']).defaultTo('active')
    table.timestamp('created_at').defaultTo(knex.fn.now())
    table.timestamp('last_login').nullable()
    
    table.unique('phone', 'uq_user_phone')
    table.index(['phone'])
    table.index(['role'])
    table.index(['apartment_id'])
    table.index(['vendor_id'])
  })
}

exports.down = function(knex) {
  return knex.schema.dropTable('users')
}
