// cucumber.js (Colocado en la raíz del proyecto)

module.exports = {
  default: {
    // 🔑 Aumenta el tiempo de espera a 10 segundos (o más)
    stepTimeout: 10000, 
    
    // Configuración para que Cucumber sepa dónde encontrar tus archivos
    paths: ['features/**/*.feature'],
    require: ['features/step_definitions/**/*.ts'],
    format: ['summary', 'html:reports/cucumber-report.html'],
    publishQuiet: true
  }
};