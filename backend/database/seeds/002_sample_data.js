exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('order_status_log').del()
  await knex('booking_items').del()
  await knex('payments').del()
  await knex('bookings').del()
  await knex('flats').del()
  await knex('towers').del()
  await knex('users').del()
  await knex('vendors').del()
  await knex('apartments').del()

  // Insert apartments
  const [apartmentId] = await knex('apartments').insert({
    name: 'Green Valley Apartments',
    address: '123 Green Valley Road, Sector 15',
    city: 'Gurgaon',
    pin: '122001'
  })

  // Insert towers
  const [towerAId] = await knex('towers').insert({
    apartment_id: apartmentId,
    name: 'Tower A',
    floors: 10
  })

  const [towerBId] = await knex('towers').insert({
    apartment_id: apartmentId,
    name: 'Tower B',
    floors: 10
  })

  // Insert flats
  const flatIds = []
  for (let floor = 1; floor <= 10; floor++) {
    for (let flat = 1; flat <= 4; flat++) {
      const [flatId] = await knex('flats').insert({
        apartment_id: apartmentId,
        tower_id: floor <= 5 ? towerAId : towerBId,
        floor: floor,
        flat_no: `${floor}${String.fromCharCode(64 + flat)}`
      })
      flatIds.push(flatId)
    }
  }

  // Insert vendors
  const [vendorId] = await knex('vendors').insert({
    name: 'Quick Press Services',
    phone: '+919876543210',
    email: 'contact@quickpress.com',
    address: 'Near Green Valley Apartments, Gurgaon',
    active: true
  })

  // Insert super admin
  await knex('users').insert({
    phone: '+919876543211',
    email: 'admin@mypress-wala.in',
    username: 'superadmin',
    role: 'super_admin',
    name: 'Super Admin',
    status: 'active'
  })

  // Insert apartment admin
  await knex('users').insert({
    phone: '+919876543212',
    email: 'admin@greenvalley.com',
    username: 'aptadmin',
    role: 'apartment_admin',
    apartment_id: apartmentId,
    name: 'Apartment Admin',
    status: 'active'
  })

  // Insert vendor user
  await knex('users').insert({
    phone: '+919876543213',
    email: 'vendor@quickpress.com',
    username: 'vendor1',
    role: 'vendor',
    vendor_id: vendorId,
    name: 'Vendor Manager',
    status: 'active'
  })

  // Insert sample residents
  const residentData = [
    { name: 'Rajesh Kumar', phone: '+919876543214' },
    { name: 'Priya Sharma', phone: '+919876543215' },
    { name: 'Amit Singh', phone: '+919876543216' },
    { name: 'Sunita Gupta', phone: '+919876543217' },
    { name: 'Vikram Patel', phone: '+919876543218' }
  ]

  for (const resident of residentData) {
    await knex('users').insert({
      phone: resident.phone,
      name: resident.name,
      role: 'resident',
      apartment_id: apartmentId,
      status: 'active'
    })
  }

  console.log('✅ Sample data seeded successfully')
}
