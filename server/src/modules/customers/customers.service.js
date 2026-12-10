import { Customer } from '../../models/Customer.js';
import { Inquiry } from '../../models/Inquiry.js';
import { Sale } from '../../models/Sale.js';
import { createTenantService } from '../../services/tenantService.js';
import { buildSearchFilter } from '../../utils/pagination.js';

const customerRepo = createTenantService(Customer, 'Customer');

export async function listCustomers(businessId, query) {
  const filter = buildSearchFilter(query.search, ['name', 'phone', 'email']);
  return customerRepo.list(businessId, filter, {
    page: query.page,
    limit: query.limit,
    sort: { name: 1 },
  });
}

export async function createCustomer(businessId, data) {
  return customerRepo.create(businessId, data);
}

export async function getCustomerById(businessId, id) {
  return customerRepo.getById(businessId, id);
}

export async function updateCustomer(businessId, id, data) {
  return customerRepo.update(businessId, id, data);
}

export async function getCustomerActivity(businessId, id) {
  const customer = await customerRepo.getById(businessId, id);
  const [inquiries, sales] = await Promise.all([
    Inquiry.find({ businessId, customerId: id })
      .sort({ createdAt: -1 })
      .limit(25)
      .populate({ path: 'productId', select: 'name' })
      .lean(),
    Sale.find({ businessId, customerId: id })
      .sort({ createdAt: -1 })
      .limit(25)
      .lean(),
  ]);

  return {
    customer,
    inquiries,
    sales,
  };
}
