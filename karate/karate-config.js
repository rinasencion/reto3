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

  config.baseUrl = getProp('api.baseUrl', 'API_BASE_URL', 'https://api.saucedemo.com');
  config.username = getProp('username', 'APP_USERNAME', 'standard_user');
  config.password = getProp('password', 'APP_PASSWORD', 'secret_sauce');
  return config;
}
