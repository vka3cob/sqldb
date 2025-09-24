require('dotenv').config();
const express = require('express');
const sql = require('mssql');
const cors = require('cors');
const app = express();
app.use(cors());
const port = 4000;

const config = {
  user: process.env.SQL_USER,
  password: process.env.SQL_PASS,
  server: process.env.SQL_SERVER,
  database: process.env.SQL_DB,
  port: Number(process.env.SQL_PORT),
  options: {
    encrypt: true,
    trustServerCertificate: true
  }
};



const sqlQuery = `
SELECT TOP 50
    A.Incident_ID,
    A.Reported_Date,
    A.Assigned_Group,
    A.Service,
    A.Priority,
    A.Operational_Categorization_Tier_1,
    B.Incident_Number ,
    B.Description,
    B.Status, 
    B.Detailed_Decription
    FROM
    T_Report_ASQ_Open_Failures A
LEFT JOIN
    T_HPD_HELP_DESK_PJFAST B
    ON A.Incident_ID = B.Incident_Number   
WHERE
    A.Assigned_Group IN ('Master Data Management MDM - 2L', 'Master Data Management MDM - 2L-EXT')
    AND  A.Service = 'PMD MDM'
    AND B.STATUS NOT IN ('Closed', 'Resolved') 
`;




app.get('/api/data', async (req, res) => {
  let pool;
  try {
    pool = await sql.connect(config);                         
    const result = await pool.request()
    .query( sqlQuery  );
    res.json(result.recordset);
  } catch (err) {
    console.error('SQL Error:', err.message);
    res.status(500).json({ error: err.message });
  } finally {
    if (pool) {
      try {
        await pool.close();                                    // ✅ close connection
        console.log('SQL connection closed.');
      } catch (closeErr) {
        console.error('Error closing SQL connection:', closeErr.message);
      }
    }
  }
});

app.listen(port, () => {
  console.log(`API server running at http://localhost:${port}`);
});
