import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Product } from '../../entities/Product';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateProductDto } from '../../dto/create-product.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async createProduct(createProductDto: CreateProductDto): Promise<Product> {
    // Check if a product with the same SKU already exists
    const existingProduct = await this.productRepository.findOne({
      where: { sku: createProductDto.sku },
    });

    if (existingProduct) {
      throw new Error(`Product with SKU ${createProductDto.sku} already exists`);
    }

    const product = new Product();
    product.sku = createProductDto.sku;
    product.name = createProductDto.name;
    product.category = createProductDto.category;

    return await this.productRepository.save(product);
  }
}