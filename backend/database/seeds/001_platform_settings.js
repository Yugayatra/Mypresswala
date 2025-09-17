exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('platform_settings').del()
  
  // Inserts seed entries
  await knex('platform_settings').insert([
    {
      id: 1,
      base_platform_fee_percent: 12.00,
      express_platform_fee_percent: 24.00,
      standard_delivery_hours: 48,
      express_delivery_hours: 24
    }
  ])
}
