import { INestApplication } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Warehouse Management System API')
    .setDescription('API documentation for the warehouse management system')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  
  // Export the document as YAML
  import('js-yaml').then(yaml => {
    const fs = require('fs');
    const path = require('path');
    
    // Create docs directory if it doesn't exist
    const docsDir = path.join(process.cwd(), 'docs');
    if (!fs.existsSync(docsDir)) {
      fs.mkdirSync(docsDir, { recursive: true });
    }
    
    // Write the YAML file
    const yamlPath = path.join(docsDir, 'api.yaml');
    fs.writeFileSync(yamlPath, yaml.dump(document));
    
    console.log(`Swagger YAML documentation generated at: ${yamlPath}`);
  }).catch(err => {
    console.error('Error generating YAML documentation:', err);
  });

  SwaggerModule.setup('api/docs', app, document);
}