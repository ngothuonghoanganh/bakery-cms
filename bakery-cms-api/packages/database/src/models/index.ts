/**
 * Database models initialization and associations
 * Exports a pure function that sets up all models and their relationships
 */

import { Sequelize } from 'sequelize';
import { ProductModel, initProductModel } from './product.model';
import { OrderModel, initOrderModel } from './order.model';
import { OrderItemModel, initOrderItemModel } from './order-item.model';
import { OrderBillModel, initOrderBillModel } from './order-bill.model';
import { PaymentModel, initPaymentModel } from './payment.model';
import { UserModel, initUserModel } from './user.model';
import { AuthSessionModel, initAuthSessionModel } from './auth-session.model';
import { BrandModel, initBrandModel } from './brand.model';
import { StockItemModel, initStockItemModel } from './stock-item.model';
import { StockItemBrandModel, initStockItemBrandModel } from './stock-item-brand.model';
import { ProductStockItemModel, initProductStockItemModel } from './product-stock-item.model';
import { StockMovementModel, initStockMovementModel } from './stock-movement.model';
import {
  StockReceivingLotModel,
  initStockReceivingLotModel,
} from './stock-receiving-lot.model';
import { FileModel, initFileModel } from './file.model';
import { ProductImageModel, initProductImageModel } from './product-image.model';
import { ProductComboItemModel, initProductComboItemModel } from './product-combo-item.model';
import { SystemSettingModel, initSystemSettingModel } from './system-setting.model';
import { RecipeModel, initRecipeModel } from './recipe.model';
import { RecipeVersionModel, initRecipeVersionModel } from './recipe-version.model';
import {
  RecipeVersionItemModel,
  initRecipeVersionItemModel,
} from './recipe-version-item.model';

// Re-export TokenType for convenience
export { TokenType } from './auth-session.model';

/**
 * Initialize all models and define their associations
 * Pure function that takes a Sequelize instance and returns configured models
 */
export const initializeModels = (sequelize: Sequelize): {
  readonly Product: typeof ProductModel;
  readonly Order: typeof OrderModel;
  readonly OrderItem: typeof OrderItemModel;
  readonly OrderBill: typeof OrderBillModel;
  readonly Payment: typeof PaymentModel;
  readonly User: typeof UserModel;
  readonly AuthSession: typeof AuthSessionModel;
  readonly Brand: typeof BrandModel;
  readonly StockItem: typeof StockItemModel;
  readonly StockItemBrand: typeof StockItemBrandModel;
  readonly ProductStockItem: typeof ProductStockItemModel;
  readonly StockMovement: typeof StockMovementModel;
  readonly StockReceivingLot: typeof StockReceivingLotModel;
  readonly File: typeof FileModel;
  readonly ProductImage: typeof ProductImageModel;
  readonly ProductComboItem: typeof ProductComboItemModel;
  readonly SystemSetting: typeof SystemSettingModel;
  readonly Recipe: typeof RecipeModel;
  readonly RecipeVersion: typeof RecipeVersionModel;
  readonly RecipeVersionItem: typeof RecipeVersionItemModel;
} => {
  // Initialize all models
  const Product = initProductModel(sequelize);
  const Order = initOrderModel(sequelize);
  const OrderItem = initOrderItemModel(sequelize);
  const OrderBill = initOrderBillModel(sequelize);
  const Payment = initPaymentModel(sequelize);
  const User = initUserModel(sequelize);
  const AuthSession = initAuthSessionModel(sequelize);
  const Brand = initBrandModel(sequelize);
  const StockItem = initStockItemModel(sequelize);
  const StockItemBrand = initStockItemBrandModel(sequelize);
  const ProductStockItem = initProductStockItemModel(sequelize);
  const StockMovement = initStockMovementModel(sequelize);
  const StockReceivingLot = initStockReceivingLotModel(sequelize);
  const File = initFileModel(sequelize);
  const ProductImage = initProductImageModel(sequelize);
  const ProductComboItem = initProductComboItemModel(sequelize);
  const SystemSetting = initSystemSettingModel(sequelize);
  const Recipe = initRecipeModel(sequelize);
  const RecipeVersion = initRecipeVersionModel(sequelize);
  const RecipeVersionItem = initRecipeVersionItemModel(sequelize);

  // Define associations
  
  // Product associations
  Product.hasMany(OrderItem, {
    foreignKey: 'productId',
    as: 'orderItems',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  // Order associations
  Order.hasMany(OrderItem, {
    foreignKey: 'orderId',
    as: 'items',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  Order.hasMany(OrderBill, {
    foreignKey: 'orderId',
    as: 'bills',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  Order.hasMany(Payment, {
    foreignKey: 'orderId',
    as: 'payments',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  // OrderItem associations
  OrderItem.belongsTo(Product, {
    foreignKey: 'productId',
    as: 'product',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  OrderItem.belongsTo(Order, {
    foreignKey: 'orderId',
    as: 'order',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  OrderItem.belongsTo(Recipe, {
    foreignKey: 'recipeId',
    as: 'recipe',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  OrderItem.belongsTo(RecipeVersion, {
    foreignKey: 'recipeVersionId',
    as: 'recipeVersion',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  // OrderBill associations
  OrderBill.belongsTo(Order, {
    foreignKey: 'orderId',
    as: 'order',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  // Payment associations
  Payment.belongsTo(Order, {
    foreignKey: 'orderId',
    as: 'order',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  Order.removeHook('afterDestroy', 'cascadeSoftDeleteOrderChildren');
  Order.addHook('afterDestroy', 'cascadeSoftDeleteOrderChildren', async (order: OrderModel, options: any) => {
    if (options.force) {
      return;
    }

    await OrderItem.destroy({
      where: { orderId: order.id },
      transaction: options.transaction,
    });

    await Payment.destroy({
      where: { orderId: order.id },
      transaction: options.transaction,
    });
  });

  Order.removeHook('afterRestore', 'cascadeRestoreOrderChildren');
  Order.addHook('afterRestore', 'cascadeRestoreOrderChildren', async (order: OrderModel, options: any) => {
    await OrderItem.restore({
      where: { orderId: order.id },
      transaction: options.transaction,
    });

    await Payment.restore({
      where: { orderId: order.id },
      transaction: options.transaction,
    });
  });

  // User associations
  User.hasMany(AuthSession, {
    foreignKey: 'userId',
    as: 'authSessions',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  // AuthSession associations
  AuthSession.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  // Stock management associations

  // StockItem associations
  StockItem.hasMany(StockItemBrand, {
    foreignKey: 'stockItemId',
    as: 'brands',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  StockItem.hasMany(ProductStockItem, {
    foreignKey: 'stockItemId',
    as: 'productStockItems',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  StockItem.hasMany(StockMovement, {
    foreignKey: 'stockItemId',
    as: 'movements',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  StockItem.hasMany(StockReceivingLot, {
    foreignKey: 'stockItemId',
    as: 'receivingLots',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  // Brand associations
  Brand.hasMany(StockItemBrand, {
    foreignKey: 'brandId',
    as: 'stockItemBrands',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  Brand.hasMany(ProductStockItem, {
    foreignKey: 'preferredBrandId',
    as: 'preferredProductStockItems',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  Brand.hasMany(StockMovement, {
    foreignKey: 'brandId',
    as: 'stockMovements',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  Brand.hasMany(StockReceivingLot, {
    foreignKey: 'brandId',
    as: 'stockReceivingLots',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  User.hasMany(StockReceivingLot, {
    foreignKey: 'createdByUserId',
    as: 'stockReceivingLots',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  // StockItemBrand associations
  StockItemBrand.belongsTo(StockItem, {
    foreignKey: 'stockItemId',
    as: 'stockItem',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  StockItemBrand.belongsTo(Brand, {
    foreignKey: 'brandId',
    as: 'brand',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  StockReceivingLot.belongsTo(StockItem, {
    foreignKey: 'stockItemId',
    as: 'stockItem',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  StockReceivingLot.belongsTo(Brand, {
    foreignKey: 'brandId',
    as: 'brand',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  StockReceivingLot.belongsTo(User, {
    foreignKey: 'createdByUserId',
    as: 'createdByUser',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  // Product associations (stock-related)
  Product.hasMany(ProductStockItem, {
    foreignKey: 'productId',
    as: 'stockItems',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  Product.hasMany(Recipe, {
    foreignKey: 'productId',
    as: 'recipes',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  // ProductStockItem associations
  ProductStockItem.belongsTo(Product, {
    foreignKey: 'productId',
    as: 'product',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  ProductStockItem.belongsTo(StockItem, {
    foreignKey: 'stockItemId',
    as: 'stockItem',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  ProductStockItem.belongsTo(Brand, {
    foreignKey: 'preferredBrandId',
    as: 'preferredBrand',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  // Recipe associations
  Recipe.belongsTo(Product, {
    foreignKey: 'productId',
    as: 'product',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  Recipe.hasMany(RecipeVersion, {
    foreignKey: 'recipeId',
    as: 'versions',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  Recipe.hasMany(OrderItem, {
    foreignKey: 'recipeId',
    as: 'orderItems',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  RecipeVersion.belongsTo(Recipe, {
    foreignKey: 'recipeId',
    as: 'recipe',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  RecipeVersion.hasMany(OrderItem, {
    foreignKey: 'recipeVersionId',
    as: 'orderItems',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  RecipeVersion.hasMany(RecipeVersionItem, {
    foreignKey: 'recipeVersionId',
    as: 'items',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  RecipeVersionItem.belongsTo(RecipeVersion, {
    foreignKey: 'recipeVersionId',
    as: 'recipeVersion',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  RecipeVersionItem.belongsTo(StockItem, {
    foreignKey: 'stockItemId',
    as: 'stockItem',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  StockItem.hasMany(RecipeVersionItem, {
    foreignKey: 'stockItemId',
    as: 'recipeVersionItems',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  RecipeVersionItem.belongsTo(Brand, {
    foreignKey: 'preferredBrandId',
    as: 'preferredBrand',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  Brand.hasMany(RecipeVersionItem, {
    foreignKey: 'preferredBrandId',
    as: 'preferredRecipeVersionItems',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  // StockMovement associations
  StockMovement.belongsTo(StockItem, {
    foreignKey: 'stockItemId',
    as: 'stockItem',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  StockMovement.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  StockMovement.belongsTo(Brand, {
    foreignKey: 'brandId',
    as: 'brand',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  // User associations (stock-related)
  User.hasMany(StockMovement, {
    foreignKey: 'userId',
    as: 'stockMovements',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  // File associations
  File.belongsTo(User, {
    foreignKey: 'uploadedBy',
    as: 'uploader',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  User.hasMany(File, {
    foreignKey: 'uploadedBy',
    as: 'uploadedFiles',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  // Product-File association (image)
  Product.belongsTo(File, {
    foreignKey: 'imageFileId',
    as: 'imageFile',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  File.hasMany(Product, {
    foreignKey: 'imageFileId',
    as: 'products',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  // Brand-File association (image/logo)
  Brand.belongsTo(File, {
    foreignKey: 'imageFileId',
    as: 'imageFile',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  File.hasMany(Brand, {
    foreignKey: 'imageFileId',
    as: 'brands',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE',
  });

  // ProductImage associations (many-to-many between Product and File)
  Product.hasMany(ProductImage, {
    foreignKey: 'productId',
    as: 'images',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  // Product combo associations
  Product.hasMany(ProductComboItem, {
    foreignKey: 'comboProductId',
    as: 'comboItems',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  Product.hasMany(ProductComboItem, {
    foreignKey: 'itemProductId',
    as: 'includedInCombos',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  ProductComboItem.belongsTo(Product, {
    foreignKey: 'comboProductId',
    as: 'comboProduct',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  ProductComboItem.belongsTo(Product, {
    foreignKey: 'itemProductId',
    as: 'itemProduct',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  });

  ProductImage.belongsTo(Product, {
    foreignKey: 'productId',
    as: 'product',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  ProductImage.belongsTo(File, {
    foreignKey: 'fileId',
    as: 'file',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  File.hasMany(ProductImage, {
    foreignKey: 'fileId',
    as: 'productImages',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  });

  return {
    Product,
    Order,
    OrderItem,
    OrderBill,
    Payment,
    User,
    AuthSession,
    Brand,
    StockItem,
    StockItemBrand,
    ProductStockItem,
    StockMovement,
    StockReceivingLot,
    File,
    ProductImage,
    ProductComboItem,
    SystemSetting,
    Recipe,
    RecipeVersion,
    RecipeVersionItem,
  };
};

// Export model classes for type checking
export {
  ProductModel,
  OrderModel,
  OrderItemModel,
  OrderBillModel,
  PaymentModel,
  UserModel,
  AuthSessionModel,
  BrandModel,
  StockItemModel,
  StockItemBrandModel,
  ProductStockItemModel,
  StockMovementModel,
  StockReceivingLotModel,
  FileModel,
  ProductImageModel,
  ProductComboItemModel,
  SystemSettingModel,
  RecipeModel,
  RecipeVersionModel,
  RecipeVersionItemModel,
};
