import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendList, sendSuccess } from '../../utils/response.js';
import * as productsService from './products.service.js';

export const listCategories = asyncHandler(async (req, res) => {
  const { items, meta } = await productsService.listCategories(req.tenantId, req.query);
  return sendList(res, items, meta);
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await productsService.createCategory(req.tenantId, req.body);
  return sendSuccess(res, category, 201);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await productsService.updateCategory(req.tenantId, req.params.id, req.body);
  return sendSuccess(res, category);
});

export const listProducts = asyncHandler(async (req, res) => {
  const { items, meta } = await productsService.listProducts(req.tenantId, req.query);
  return sendList(res, items, meta);
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await productsService.getProductById(req.tenantId, req.params.id);
  return sendSuccess(res, product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await productsService.createProduct(req.tenantId, req.user._id, req.body);
  return sendSuccess(res, product, 201);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await productsService.updateProduct(req.tenantId, req.params.id, req.body);
  return sendSuccess(res, product);
});
