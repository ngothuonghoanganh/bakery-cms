import { fileService } from '../../../../services/file.service';
import type { Product } from '../../../../types/models/product.model';

/** Primary image URL for a product, or null when it has none. */
export const getProductImageUrl = (record: Product): string | null => {
  if (record.images && record.images.length > 0) {
    const primaryImage = record.images.find((img) => img.isPrimary) || record.images[0];
    if (primaryImage?.file?.id) {
      return fileService.getDownloadUrl(primaryImage.file.id);
    }
    if (primaryImage?.fileId) {
      return fileService.getDownloadUrl(primaryImage.fileId);
    }
  }
  if (record.imageFile) {
    return fileService.getDownloadUrl(record.imageFile.id);
  }
  return record.imageUrl || null;
};
