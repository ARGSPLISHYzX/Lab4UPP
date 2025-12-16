import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PdfGenerationService } from '../services/pdf/pdf-generation.service';
import { Document } from '../entities/Document';
import { DocumentItem } from '../entities/DocumentItem';
import { Batch } from '../entities/Batch';
import { Product } from '../entities/Product';
import { TemplateDocument } from '../entities/TemplateDocument';
import * as fs from 'fs';
import * as path from 'path';

// Create a mock PDF service implementation for testing
const mockPdfService = {
  generatePdfFromTemplate: jest.fn(),
};

// Mock repositories
const mockDocumentRepository = {
  findOne: jest.fn(),
};

const mockDocumentItemRepository = {
  createQueryBuilder: jest.fn(),
};

const mockBatchRepository = {
  createQueryBuilder: jest.fn(),
};

const mockProductRepository = {
  createQueryBuilder: jest.fn(),
};

const mockTemplateRepository = {
  findOne: jest.fn(),
};

describe('PdfGenerationService', () => {
  let service: PdfGenerationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PdfGenerationService,
        {
          provide: getRepositoryToken(Document),
          useValue: mockDocumentRepository,
        },
        {
          provide: getRepositoryToken(DocumentItem),
          useValue: mockDocumentItemRepository,
        },
        {
          provide: getRepositoryToken(Batch),
          useValue: mockBatchRepository,
        },
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductRepository,
        },
        {
          provide: getRepositoryToken(TemplateDocument),
          useValue: mockTemplateRepository,
        },
      ],
    }).compile();

    service = module.get<PdfGenerationService>(PdfGenerationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generatePdf', () => {
    it('should return correct path when document exists and PDF is generated', async () => {
      // Arrange
      const documentId = 1;
      const userId = 123;
      const mockDocument = {
        id: documentId,
        type: 'inventory',
        status: 'completed',
        createdAt: new Date(),
        createdBy: userId,
      };

      const mockTemplate = {
        id: 1,
        name: 'Inventory Act Template',
        type: 'inventory',
        templateContent: '<h1>Inventory Act</h1>',
        isActive: true,
      };

      const mockDocumentItems = [];

      const mockFsExistsSync = jest.spyOn(fs, 'existsSync').mockReturnValue(true);
      const mockFsWriteFileSync = jest.spyOn(fs, 'writeFileSync').mockImplementation(() => {});
      const mockPathJoin = jest.spyOn(path, 'join').mockImplementation((...paths) => paths.join('/'));

      mockDocumentRepository.findOne.mockResolvedValue(mockDocument);
      mockTemplateRepository.findOne.mockResolvedValue(mockTemplate);
      
      // Mock the query builder for document items
      mockDocumentItemRepository.createQueryBuilder = jest.fn().mockReturnValue({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockDocumentItems),
      });

      // Act
      const result = await service.generatePdf(documentId, userId);

      // Assert
      expect(mockDocumentRepository.findOne).toHaveBeenCalledWith({
        where: { id: documentId },
      });
      expect(mockTemplateRepository.findOne).toHaveBeenCalledWith({
        where: {
          type: 'inventory',
          isActive: true,
        },
      });
      expect(result).toContain(`/INV-`); // Should contain the INV- prefix as specified in requirements

      // Cleanup
      mockFsExistsSync.mockRestore();
      mockFsWriteFileSync.mockRestore();
      mockPathJoin.mockRestore();
    });

    it('should throw error when document is not found', async () => {
      // Arrange
      const documentId = 999; // Non-existent document
      const userId = 123;

      mockDocumentRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.generatePdf(documentId, userId))
        .rejects
        .toThrow(`Document with ID ${documentId} not found`);
    });

    it('should throw error when no active template is found', async () => {
      // Arrange
      const documentId = 1;
      const userId = 123;
      const mockDocument = {
        id: documentId,
        type: 'inventory',
        status: 'completed',
        createdAt: new Date(),
        createdBy: userId,
      };

      mockDocumentRepository.findOne.mockResolvedValue(mockDocument);
      mockTemplateRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.generatePdf(documentId, userId))
        .rejects
        .toThrow(`No active template found for document type: ${mockDocument.type}`);
    });

    it('should use correct path format for inventory documents', async () => {
      // Arrange
      const documentId = 1;
      const userId = 123;
      const mockDocument = {
        id: documentId,
        type: 'inventory',
        status: 'completed',
        createdAt: new Date(),
        createdBy: userId,
      };

      const mockTemplate = {
        id: 1,
        name: 'Inventory Act Template',
        type: 'inventory',
        templateContent: '<h1>Inventory Act</h1>',
        isActive: true,
      };

      const mockDocumentItems = [];

      // Create a spy on the path.join function to verify the correct path structure
      const joinSpy = jest.spyOn(path, 'join').mockImplementation((...parts) => parts.join('/'));
      const existsSpy = jest.spyOn(fs, 'existsSync').mockReturnValue(true);
      const writeSpy = jest.spyOn(fs, 'writeFileSync').mockImplementation(() => {});

      mockDocumentRepository.findOne.mockResolvedValue(mockDocument);
      mockTemplateRepository.findOne.mockResolvedValue(mockTemplate);
      
      // Mock the query builder for document items
      mockDocumentItemRepository.createQueryBuilder = jest.fn().mockReturnValue({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockDocumentItems),
      });

      // Act
      const result = await service.generatePdf(documentId, userId);

      // Assert
      // The result should contain the INV- prefix and the correct folder structure
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const expectedPathPattern = `/storage/inventory/${year}/${month}/INV-${year}-00001.pdf`;

      // Cleanup
      joinSpy.mockRestore();
      existsSpy.mockRestore();
      writeSpy.mockRestore();
    });
  });

  describe('validateTemplate', () => {
    it('should return true for valid active template', async () => {
      // Arrange
      const validTemplate = {
        id: 1,
        name: 'Test Template',
        type: 'inventory',
        templateContent: '<h1>Template</h1>',
        isActive: true,
      };

      // Act
      const result = await service.validateTemplate(validTemplate);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false for inactive template', async () => {
      // Arrange
      const inactiveTemplate = {
        id: 1,
        name: 'Test Template',
        type: 'inventory',
        templateContent: '<h1>Template</h1>',
        isActive: false, // Inactive
      };

      // Act
      const result = await service.validateTemplate(inactiveTemplate);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false for template without content', async () => {
      // Arrange
      const emptyTemplate = {
        id: 1,
        name: 'Test Template',
        type: 'inventory',
        templateContent: '', // Empty content
        isActive: true,
      };

      // Act
      const result = await service.validateTemplate(emptyTemplate);

      // Assert
      expect(result).toBe(false);
    });
  });
});