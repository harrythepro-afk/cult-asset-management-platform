import { PrismaClient, RoleName, AssetStatus, AssetCondition, BookingStatus, IssueStatus, MaintenanceStatus, AuditAction, NotificationType } from '@prisma/client';
import bcrypt from 'bcryptjs';
import QRCode from 'qrcode';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Clear existing data in correct dependency order
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.assetReturn.deleteMany();
  await prisma.assetIssue.deleteMany();
  await prisma.assetBooking.deleteMany();
  await prisma.assetMaintenance.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.location.deleteMany();
  await prisma.category.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();

  console.log('🧹 Database cleared.');

  // 2. Create Roles
  const roles = await Promise.all(
    Object.values(RoleName).map((role) =>
      prisma.role.create({
        data: {
          name: role,
          description: `${role.charAt(0) + role.slice(1).toLowerCase()} role with specific access privileges.`,
        },
      })
    )
  );

  const adminRole = roles.find((r) => r.name === RoleName.ADMIN)!;
  const managerRole = roles.find((r) => r.name === RoleName.MANAGER)!;
  const employeeRole = roles.find((r) => r.name === RoleName.EMPLOYEE)!;
  const viewerRole = roles.find((r) => r.name === RoleName.VIEWER)!;

  console.log('🎭 Roles created.');

  // 3. Create Permissions
  const resources = [
    'user',
    'asset',
    'category',
    'location',
    'vendor',
    'department',
    'booking',
    'issue',
    'return',
    'maintenance',
    'auditLog',
    'analytics',
  ];

  const actions = ['create', 'read', 'update', 'delete', 'approve', 'reject'];

  const permissionsList: { resource: string; action: string; name: string }[] = [];

  // Generate valid permutations of resources and actions
  for (const r of resources) {
    let allowedActions = ['read'];
    if (['user', 'asset', 'category', 'location', 'vendor', 'department', 'issue', 'maintenance'].includes(r)) {
      allowedActions = ['create', 'read', 'update', 'delete'];
    } else if (r === 'booking') {
      allowedActions = ['create', 'read', 'update', 'delete', 'approve', 'reject'];
    } else if (r === 'return') {
      allowedActions = ['create', 'read'];
    } else if (r === 'auditLog' || r === 'analytics') {
      allowedActions = ['read'];
    }

    for (const a of allowedActions) {
      permissionsList.push({
        resource: r,
        action: a,
        name: `${r}:${a}`,
      });
    }
  }

  const createdPermissions = await Promise.all(
    permissionsList.map((p) =>
      prisma.permission.create({
        data: {
          name: p.name,
          resource: p.resource,
          action: p.action,
          description: `Permission to ${p.action} ${p.resource}`,
        },
      })
    )
  );

  console.log(`🔑 ${createdPermissions.length} permissions created.`);

  // 4. Assign Permissions to Roles (RolePermissions)
  // Admin gets all permissions
  await Promise.all(
    createdPermissions.map((perm) =>
      prisma.rolePermission.create({
        data: {
          roleId: adminRole.id,
          permissionId: perm.id,
        },
      })
    )
  );

  // Manager gets operational permissions
  const managerPerms = createdPermissions.filter((p) => {
    if (p.resource === 'user' && p.action !== 'read') return false; // Managers cannot write users
    if (p.resource === 'auditLog') return false; // Managers cannot read raw audit logs
    return true;
  });
  await Promise.all(
    managerPerms.map((perm) =>
      prisma.rolePermission.create({
        data: {
          roleId: managerRole.id,
          permissionId: perm.id,
        },
      })
    )
  );

  // Employee gets self-service permissions
  const employeePerms = createdPermissions.filter((p) => {
    if (p.resource === 'asset' && p.action === 'read') return true;
    if (p.resource === 'department' && p.action === 'read') return true;
    if (p.resource === 'booking' && ['create', 'read'].includes(p.action)) return true;
    if (p.resource === 'issue' && p.action === 'read') return true;
    if (p.resource === 'return' && p.action === 'read') return true;
    if (['category', 'location', 'vendor'].includes(p.resource) && p.action === 'read') return true;
    return false;
  });
  await Promise.all(
    employeePerms.map((perm) =>
      prisma.rolePermission.create({
        data: {
          roleId: employeeRole.id,
          permissionId: perm.id,
        },
      })
    )
  );

  // Viewer gets read-only permissions on assets and departments
  const viewerPerms = createdPermissions.filter(
    (p) => p.action === 'read' && ['asset', 'department', 'category', 'location', 'vendor'].includes(p.resource)
  );
  await Promise.all(
    viewerPerms.map((perm) =>
      prisma.rolePermission.create({
        data: {
          roleId: viewerRole.id,
          permissionId: perm.id,
        },
      })
    )
  );

  console.log('🤝 Role permissions mapped.');

  // 5. Create Departments
  const depts = [
    { name: 'Engineering', description: 'Product development and technical operations' },
    { name: 'Human Resources', description: 'Talent acquisition and employee relations' },
    { name: 'Marketing', description: 'Brand management and advertising campaigns' },
    { name: 'Finance', description: 'Financial planning, accounting, and reporting' },
    { name: 'Operations', description: 'General business operations and facilities' },
  ];
  const createdDepts = await Promise.all(
    depts.map((d) => prisma.department.create({ data: d }))
  );
  console.log('🏢 Departments created.');

  // 6. Create Users
  const passwordHash = await bcrypt.hash('password123', 10);

  const usersData = [
    {
      email: 'admin@cultplatform.com',
      password: passwordHash,
      firstName: 'Alex',
      lastName: 'Admin',
      phone: '+15550001',
      roleId: adminRole.id,
      departmentId: createdDepts.find((d) => d.name === 'Engineering')!.id,
    },
    {
      email: 'manager@cultplatform.com',
      password: passwordHash,
      firstName: 'Mary',
      lastName: 'Manager',
      phone: '+15550002',
      roleId: managerRole.id,
      departmentId: createdDepts.find((d) => d.name === 'Operations')!.id,
    },
    {
      email: 'employee@cultplatform.com',
      password: passwordHash,
      firstName: 'Emily',
      lastName: 'Employee',
      phone: '+15550003',
      roleId: employeeRole.id,
      departmentId: createdDepts.find((d) => d.name === 'Marketing')!.id,
    },
    {
      email: 'viewer@cultplatform.com',
      password: passwordHash,
      firstName: 'Victor',
      lastName: 'Viewer',
      phone: '+15550004',
      roleId: viewerRole.id,
      departmentId: createdDepts.find((d) => d.name === 'Finance')!.id,
    },
  ];

  const createdUsers = await Promise.all(
    usersData.map((u) => prisma.user.create({ data: u }))
  );

  const adminUser = createdUsers[0];
  const managerUser = createdUsers[1];
  const employeeUser = createdUsers[2];

  console.log('👥 Users created.');

  // Update engineering managerId to Alex Admin
  await prisma.department.update({
    where: { id: createdDepts[0].id },
    data: { managerId: adminUser.id },
  });

  // 7. Create Categories
  const categories = [
    { name: 'Audio & Sound', description: 'Microphones, PA systems, and sound consoles', icon: 'volume2' },
    { name: 'Musical Instruments', description: 'Pianos, guitars, drums, and keyboard instruments', icon: 'music' },
    { name: 'Stage & Lighting', description: 'Spotlights, LED par cans, and lighting controllers', icon: 'lightbulb' },
    { name: 'Photography & Video', description: 'DSLR cameras, lenses, tripods, and video rigs', icon: 'camera' },
    { name: 'Art & Costume', description: 'Traditional dance wear, theatrical props, and canvases', icon: 'palette' },
  ];
  const createdCategories = await Promise.all(
    categories.map((c) => prisma.category.create({ data: c }))
  );
  console.log('📁 Categories created.');

  // 8. Create Locations
  const locations = [
    { name: 'Main Auditorium', address: 'Cult Center Main Hall, Bldg 1', building: 'Building A', floor: '1st', room: 'Auditorium' },
    { name: 'Music Jam Room', address: 'Cult Center Jam Space, Bldg 2', building: 'Building B', floor: '2nd', room: 'Room 204' },
    { name: 'Art & Painting Studio', address: 'Cult Center Creative Lab, Bldg 1', building: 'Building A', floor: '3rd', room: 'Room 302' },
  ];
  const createdLocations = await Promise.all(
    locations.map((l) => prisma.location.create({ data: l }))
  );
  console.log('📍 Locations created.');

  // 9. Create Vendors
  const vendors = [
    { name: 'Yamaha Music Store', email: 'sales@yamahamusic.com', phone: '+18005550199', address: 'Hamamatsu, Japan', website: 'yamahamusic.com', contactName: 'Taro Yamaha' },
    { name: 'Bose Audio Labs', email: 'support@boseaudio.com', phone: '+18005550200', address: 'Framingham, MA', website: 'bose.com', contactName: 'Amar Bose' },
    { name: 'Stagecraft Lighting Co.', email: 'orders@stagecraft.com', phone: '+18005550300', address: 'Las Vegas, NV', website: 'stagecraftlighting.com', contactName: 'Lucy Light' },
    { name: 'Canon Imaging Solutions', email: 'biz@canon.com', phone: '+18005550400', address: 'Tokyo, Japan', website: 'canon.com', contactName: 'Ken Canon' },
  ];
  const createdVendors = await Promise.all(
    vendors.map((v) => prisma.vendor.create({ data: v }))
  );
  console.log('🏬 Vendors created.');

  // 10. Create Assets with generated QR code data URI
  const assetsData = [
    {
      name: 'Yamaha Grand Piano GB1K',
      description: 'Polished ebony baby grand piano, premium concert sound',
      assetTag: 'AST-INS-001',
      serialNumber: 'YAM-GB1K-9921',
      status: AssetStatus.AVAILABLE,
      condition: AssetCondition.NEW,
      purchaseDate: new Date('2026-01-10'),
      purchaseCost: 14999.00,
      warrantyExpiry: new Date('2031-01-10'),
      categoryId: createdCategories.find((c) => c.name === 'Musical Instruments')!.id,
      locationId: createdLocations.find((l) => l.name === 'Music Jam Room')!.id,
      vendorId: createdVendors.find((v) => v.name === 'Yamaha Music Store')!.id,
    },
    {
      name: 'Bose L1 Pro PA System',
      description: 'Portable line array system with built-in mixer and bluetooth control',
      assetTag: 'AST-AUD-001',
      serialNumber: 'BOS-L1P-8827',
      status: AssetStatus.ISSUED,
      condition: AssetCondition.GOOD,
      purchaseDate: new Date('2025-10-15'),
      purchaseCost: 1899.00,
      warrantyExpiry: new Date('2027-10-15'),
      categoryId: createdCategories.find((c) => c.name === 'Audio & Sound')!.id,
      locationId: createdLocations.find((l) => l.name === 'Main Auditorium')!.id,
      vendorId: createdVendors.find((v) => v.name === 'Bose Audio Labs')!.id,
    },
    {
      name: 'Stagecraft LED Par Cans Set',
      description: 'Pack of 8 RGBW LED stage par lights with DMX controller',
      assetTag: 'AST-LGT-001',
      serialNumber: 'STG-PAR-7712',
      status: AssetStatus.BOOKED,
      condition: AssetCondition.GOOD,
      purchaseDate: new Date('2025-05-20'),
      purchaseCost: 1250.00,
      warrantyExpiry: new Date('2028-05-20'),
      categoryId: createdCategories.find((c) => c.name === 'Stage & Lighting')!.id,
      locationId: createdLocations.find((l) => l.name === 'Main Auditorium')!.id,
      vendorId: createdVendors.find((v) => v.name === 'Stagecraft Lighting Co.')!.id,
    },
    {
      name: 'Canon EOS R5 Video Kit',
      description: '8K mirrorless camera body, 24-70mm f/2.8 lens, and DJI gimbal',
      assetTag: 'AST-VID-001',
      serialNumber: 'CAN-R5V-6611',
      status: AssetStatus.UNDER_MAINTENANCE,
      condition: AssetCondition.FAIR,
      purchaseDate: new Date('2024-03-12'),
      purchaseCost: 4500.00,
      warrantyExpiry: new Date('2027-03-12'),
      categoryId: createdCategories.find((c) => c.name === 'Photography & Video')!.id,
      locationId: createdLocations.find((l) => l.name === 'Art & Painting Studio')!.id,
      vendorId: createdVendors.find((v) => v.name === 'Canon Imaging Solutions')!.id,
    },
    {
      name: 'Gibson Les Paul Standard',
      description: '60s Heritage Cherry Sunburst electric guitar',
      assetTag: 'AST-INS-002',
      serialNumber: 'GIB-LP60-5541',
      status: AssetStatus.AVAILABLE,
      condition: AssetCondition.GOOD,
      purchaseDate: new Date('2025-07-22'),
      purchaseCost: 2799.00,
      warrantyExpiry: new Date('2028-07-22'),
      categoryId: createdCategories.find((c) => c.name === 'Musical Instruments')!.id,
      locationId: createdLocations.find((l) => l.name === 'Music Jam Room')!.id,
      vendorId: createdVendors.find((v) => v.name === 'Yamaha Music Store')!.id,
    },
    {
      name: 'Shure SM7B Vocal Microphone',
      description: 'Cardioid dynamic vocal microphone with studio accessories',
      assetTag: 'AST-AUD-002',
      serialNumber: 'SHU-SM7B-4432',
      status: AssetStatus.AVAILABLE,
      condition: AssetCondition.GOOD,
      purchaseDate: new Date('2026-02-18'),
      purchaseCost: 399.00,
      warrantyExpiry: new Date('2028-02-18'),
      categoryId: createdCategories.find((c) => c.name === 'Audio & Sound')!.id,
      locationId: createdLocations.find((l) => l.name === 'Music Jam Room')!.id,
      vendorId: createdVendors.find((v) => v.name === 'Bose Audio Labs')!.id,
    },
    {
      name: 'Traditional Kathakali Costume Set',
      description: 'Authentic Kathakali dance outfit with elaborate headgear and ornaments',
      assetTag: 'AST-ART-001',
      serialNumber: 'KTH-CST-3321',
      status: AssetStatus.AVAILABLE,
      condition: AssetCondition.NEW,
      purchaseDate: new Date('2026-04-05'),
      purchaseCost: 1500.00,
      warrantyExpiry: new Date('2027-04-05'),
      categoryId: createdCategories.find((c) => c.name === 'Art & Costume')!.id,
      locationId: createdLocations.find((l) => l.name === 'Art & Painting Studio')!.id,
      vendorId: createdVendors.find((v) => v.name === 'Stagecraft Lighting Co.')!.id,
    },
  ];

  const createdAssets = await Promise.all(
    assetsData.map(async (a) => {
      const qrCode = await QRCode.toDataURL(a.assetTag);
      return prisma.asset.create({
        data: {
          ...a,
          qrCode,
        },
      });
    })
  );

  console.log('💻 Assets created (with actual QR codes generated).');

  // 11. Create Bookings
  const booking1 = await prisma.assetBooking.create({
    data: {
      assetId: createdAssets.find((a) => a.assetTag === 'AST-LGT-001')!.id,
      requesterId: employeeUser.id,
      status: BookingStatus.APPROVED,
      purpose: 'Stage lighting setup for annual festival rehearsal',
      startDate: new Date('2026-07-01'),
      endDate: new Date('2026-12-31'),
      approvedAt: new Date(),
      approverId: managerUser.id,
    },
  });

  const booking2 = await prisma.assetBooking.create({
    data: {
      assetId: createdAssets.find((a) => a.assetTag === 'AST-INS-001')!.id,
      requesterId: employeeUser.id,
      status: BookingStatus.PENDING,
      purpose: 'Concert grand piano recording session',
      startDate: new Date('2026-06-15'),
      endDate: new Date('2026-06-22'),
    },
  });

  console.log('📅 Bookings created.');

  // 12. Create Asset Issues
  const issue1 = await prisma.assetIssue.create({
    data: {
      assetId: createdAssets.find((a) => a.assetTag === 'AST-AUD-001')!.id,
      issuedToId: employeeUser.id,
      issuedById: adminUser.id,
      status: IssueStatus.ISSUED,
      issueDate: new Date('2026-05-15'),
      expectedReturn: new Date('2027-05-15'),
      conditionOnIssue: AssetCondition.GOOD,
      notes: 'PA system checked out for Jam room backup',
    },
  });

  console.log('📤 Issues created.');

  // 13. Create Maintenance records
  const maint1 = await prisma.assetMaintenance.create({
    data: {
      assetId: createdAssets.find((a) => a.assetTag === 'AST-VID-001')!.id,
      title: 'Sensor Cleaning and Calibration',
      description: 'Camera sensor has dust spots. Gimbal balance is off.',
      status: MaintenanceStatus.IN_PROGRESS,
      scheduledDate: new Date('2026-06-10'),
      cost: 150.00,
      vendor: 'Canon Repair Center',
      notes: 'Scheduled for express repair service.',
    },
  });

  console.log('🔧 Maintenance entries created.');

  // 14. Create Notifications
  await prisma.notification.create({
    data: {
      userId: employeeUser.id,
      type: NotificationType.BOOKING_APPROVED,
      title: 'Monitor Booking Approved',
      message: 'Your booking request for Dell UltraSharp 32" has been approved.',
      isRead: false,
    },
  });

  await prisma.notification.create({
    data: {
      userId: managerUser.id,
      type: NotificationType.BOOKING_REQUEST,
      title: 'New MacBook Booking Request',
      message: 'Emily Employee requested MacBook Pro 16" for Software testing.',
      isRead: false,
    },
  });

  console.log('🔔 Notifications created.');

  // 15. Create Audit Logs
  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      assetId: createdAssets[0].id,
      action: AuditAction.CREATE,
      entity: 'Asset',
      entityId: createdAssets[0].id,
      newValues: createdAssets[0] as any,
    },
  });

  console.log('📝 Audit logs seeded.');
  console.log('✅ Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
