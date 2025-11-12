// test-relations.js
const { Producto, Categoria, Proveedor, Review } = require('./models');

async function testRelations() {
  try {
    console.log('🔗 Probando relaciones entre modelos...\n');

    // 1. Producto con Categoría
    console.log('1️⃣ Productos con Categoría:');
    const productosConCategoria = await Producto.findAll({
      include: [{
        model: Categoria,
        as: 'categoria',
        attributes: ['nombre']
      }],
      limit: 3
    });

    productosConCategoria.forEach(producto => {
      console.log(`   - ${producto.nombre} → ${producto.categoria?.nombre || 'Sin categoría'}`);
    });

    // 2. Producto con Proveedor
    console.log('\n2️⃣ Productos con Proveedor:');
    const productosConProveedor = await Producto.findAll({
      include: [{
        model: Proveedor,
        as: 'proveedor',
        attributes: ['nombre']
      }],
      limit: 3
    });

    productosConProveedor.forEach(producto => {
      console.log(`   - ${producto.nombre} → ${producto.proveedor?.nombre || 'Sin proveedor'}`);
    });

    // 3. Categoría con sus productos
    console.log('\n3️⃣ Categorías con cantidad de productos:');
    const categoriasConProductos = await Categoria.findAll({
      include: [{
        model: Producto,
        as: 'productos',
        attributes: ['id']
      }]
    });

    categoriasConProductos.forEach(categoria => {
      console.log(`   - ${categoria.nombre}: ${categoria.productos?.length || 0} productos`);
    });

    console.log('\n✅ ¡Relaciones funcionando correctamente!');

  } catch (error) {
    console.error('❌ Error probando relaciones:', error.message);
  }

  process.exit(0);
}

testRelations();