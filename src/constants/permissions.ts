export const PermissionAdminModules = {
    user: {
      CREATE: 'admin.user.create',
      LIST: 'admin.user.list',
      DETAILS: 'admin.user.details',
      UPDATE: 'admin.user.update',
      DELETE: 'admin.user.delete',
    },
    role: {
      CREATE: 'admin.role.create',
      LIST: 'admin.role.list',
      DETAILS: 'admin.role.details',
      UPDATE: 'admin.role.update',
      DELETE: 'admin.role.delete',
    },
    hub: {
      CREATE: 'admin.hub.create',
      LIST: 'admin.hub.list',
      DETAILS: 'admin.hub.details',
      UPDATE: 'admin.hub.update',
      DELETE: 'admin.hub.delete',
    },
    hubUser: {
      CREATE: 'admin.hub.user.create',
      LIST: 'admin.hub.user.list',
      DETAILS: 'admin.hub.user.details',
      UPDATE: 'admin.hub.user.update',
      DELETE: 'admin.hub.user.delete',
    },
    settings: {
      list: 'admin.settings.list',
      get_shipping: 'admin.settings.get.shipping',
      update_shipping: 'admin.settings.update.shipping',
      update_package_size: 'admin.settings.update.package.size',
      get_package_size: 'admin.settings.get.package.size',
      get_profit_distribution: 'admin.settings.get.profit.distribution',
      update_profit_distribution: 'admin.settings.update.profit.distribution',
      get_banks: "admin.settings.get.banks",
      update_banks: "admin.settings.update.banks",
      add_bank: "admin.settings.add.bank"
    },
    driver: {
      CREATE: 'admin.driver.create',
      DETAILS: 'admin.driver.details',
      LIST: 'admin.driver.list',
      UPDATE: 'admin.driver.update',
      DELETE: 'admin.driver.delete',
    },
    vehicle: {
      CREATE: 'admin.vehicle.create',
      DETAILS: 'admin.vehicle.details',
      LIST: 'admin.vehicle.list',
      UPDATE: 'admin.vehicle.update',
      DELETE: 'admin.vehicle.delete',
    },
    payout: {
        LIST: "admin.payout.list",
        UPDATE: "admin.payout.update",
        DETAILS: "admin.payout.details"
    },
    remittance: {
        LIST: "admin.remittance.list",
        UPDATE: "admin.remittance.update",
        DETAILS: "admin.remittance.details"
    },
    transport: {
        CREATE: "admin.transport.create",
        LIST: "admin.transport.list",
        DETAILS: "admin.transport.details",
        UPDATE: "admin.transport.update",
        RECEIVE: "admin.transport.receive",
        ADD_PARCEL: "admin.transport.add_parcel",
        DISPATCH: "admin.transport.dispatch",
        COMPLETE: "admin.transport.complete",
        DELETE: "admin.transport.delete"
    },
    parcel: {
        CREATE: "admin.parcel.create",
        LIST: "admin.parcel.list",
        UPDATE: "admin.parcel.update",
        DELETE: "admin.parcel.delete",
        DETAILS: "admin.parcel.details",
        PICKUP: "admin.parcel.pickup",
        RESOLVE_ISSUE: "admin.parcel.resolve_issue"
    },
  };
  