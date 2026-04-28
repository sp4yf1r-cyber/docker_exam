-- Create separate databases for each microservice
CREATE DATABASE authdb;
CREATE DATABASE userdb;
CREATE DATABASE productdb;
CREATE DATABASE orderdb;

GRANT ALL PRIVILEGES ON DATABASE authdb TO shopuser;
GRANT ALL PRIVILEGES ON DATABASE userdb TO shopuser;
GRANT ALL PRIVILEGES ON DATABASE productdb TO shopuser;
GRANT ALL PRIVILEGES ON DATABASE orderdb TO shopuser;
