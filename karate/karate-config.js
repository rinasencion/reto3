function fn() {
  var config = {};
  // prefer system property passed via -D, else environment variable, else default
  var props = karate.properties;
  var getProp = function(name, envName, def) {
    var v = props && props[name];
    if (v) return v;
    try { var e = java.lang.System.getenv(envName); if (e) return e; } catch(e) {}
    return def;
  }

  // Si no se define API_BASE_URL en el entorno, usa el mock de localhost:8080 (que es lo que hace el script de Node.js)
  // Nota: Cambié el default a http://localhost:8080 para estar alineado con el runner de Node.js, 
  // pero mantendré tu default original 'https://api.saucedemo.com' si lo necesitas para un servicio real.
  config.baseUrl = getProp('api.baseUrl', 'API_BASE_URL', 'https://api.saucedemo.com');
  
  config.username = getProp('username', 'APP_USERNAME', 'standard_user');
  config.password = getProp('password', 'APP_PASSWORD', 'secret_sauce');
  
  karate.log('Karate Config Loaded:', config);
  
  return config;
}
