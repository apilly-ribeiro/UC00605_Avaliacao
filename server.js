// ============================================================
// Avaliacao Final - API REST de Catalogo de Filmes e Series
// ============================================================
//
// Implementa este servidor do zero usando:
//
// - express
// - dotenv
// - mysql2/promise
//
// A base de dados, a tabela e os dados iniciais devem ser criados
// no MySQL Workbench com o ficheiro database.sql.
//
// Rotas obrigatorias:
//
// GET    /api/estado - OK
// GET    /api/filmes - OK
// GET    /api/filmes/:id - OK
// POST   /api/filmes - OK
// PUT    /api/filmes/:id - ok
// PATCH  /api/filmes/:id/visto - OK
// DELETE /api/filmes/:id - OK
//
// Testa tudo no Postman, Thunder Client ou Bruno.

require("dotenv").config()
const express = require("express")
const app = express()
const path = require("path")
const mysql = require("mysql2/promise")
const PORT = 3000



const pool = mysql.createPool({
    host: process.env.DATABASE_HOST || 'localhost',
    user: process.env.DATABASE_USER || 'root',
    password: process.env.DATABASE_PASSWORD || 'yes',
    database: process.env.DATABASE_NAME || 'filmes',
    waitForConnections: true,
    connectionLimit: 12,
    queueLimit: 0
});



app.use(express.json())


app.get("/api/estado", (req, res) => {
  res.json({
    estado: "ok",
    aplicacao: "filmes"
  });
});

app.get('/api/filmes', async (req, res) => {
    try {
        const [linhas] = await pool.query('SELECT * FROM filmes');
        res.status(200).json(linhas);
    } catch (erro) {
        res.status(500).json({ erro: 'Erro ao procurar filmes', detalhe: erro.message });
    }
});


app.get('/api/filmes/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [linhas] = await pool.query('SELECT * FROM filmes WHERE id = ?', [id]);
        if (linhas.length === 0) {
            return res.status(404).json({ erro: 'Filme não encontrado' });
        }
        res.status(200).json(linhas[0]);
    } catch (erro) {
        res.status(500).json({ erro: 'Erro ao buscar o filme', detalhe: erro.message });
    }
});


app.post('/api/filmes', async (req, res) => {
    const {titulo, realizador, genero, ano, tipo, avaliacao, visto} = req.body;
    if (!titulo || !realizador || !genero || !ano || !tipo || !avaliacao || !visto){
        return res.status(400).json({erro: "Preencher campos obrigatórios"})
    }
    const query ="INSERT INTO filmes (titulo, realizador, genero, ano, tipo, avaliacao, visto) VALUES (?,?,?,?,?,?,?)"
    const [resposta] = await pool.execute(query, [titulo, realizador, genero, ano, tipo, avaliacao, visto])
    res.status(201).json({mensagem: "filme criado com sucesso!"})
  })



app.put("/api/filmes/:id", async (req,res) =>{
    const id = Number(req.params.id)
    const query = "SELECT * FROM filmes WHERE id = ?"
    const [filmes] = await pool.execute(query, [id])
    if (filmes.length === 0){
        res.status(404).json({mensagem: "Este filme não existe!"})
    }
    const {titulo, realizador, genero, ano, tipo, avaliacao} = req.body
    if (!titulo || !realizador || !genero || !ano || !tipo || !avaliacao){
        return res.status(400).json({erro: "Preencher campos obrigatórios"})
    }
    const query2 = "UPDATE filmes SET titulo = ?, realizador = ?, genero =?, ano = ?, tipo = ?, avaliacao = ? WHERE id = ?"
    const [resultado] = await pool.execute(query2, [titulo, realizador, genero, ano, tipo, avaliacao, id])
 
    res.status(200).json({mensagem: "filme alterado com sucesso"})
  })


app.patch('/api/filmes/:id/visto', async (req, res) => {
    const { id } = req.params;
    const { visto } = req.body; // Deve receber 1 (verdadeiro) ou 0 (falso)
    try {
        const [resultado] = await pool.query(
            'UPDATE filmes SET visto = ? WHERE id = ?',
            [visto, id]
        );
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Filme não encontrado' });
        }
        res.status(200).json({ message: 'Status "visto" atualizado com sucesso' });
    } catch (erro) {
        res.status(500).json({ erro: 'Erro ao atualizar status', detalhe: erro.message });
    }
});


// app.delete('/api/filmes/:id', async (req, res) => {
//     const { id } = req.params;
//     try {
//         const [resultado] = await pool.query('DELETE FROM filmes WHERE id = ?', [id]);
//         if (resultado.affectedRows === 0) {
//             return res.status(404).json({ erro: 'Filme não encontrado para eliminar' });
//         }
//         res.status(200).json({ message: 'Filme eliminado com sucesso' });
//     } catch (erro) {
//         res.status(500).json({ erro: 'Erro ao eliminar filme', detalhe: erro.message });
//     }
// });

app.delete("/api/filmes/:id", async (req,res) =>{
    const id = Number(req.params.id)
    const query = "SELECT * FROM filmes WHERE id = ?"
    const [filmes] = await pool.execute(query, [id])
    if (filmes.length === 0){
      return res.status(404).json({erro: "filme não encontrado"})
    }
 
    const query2 = "DELETE FROM filmes WHERE id = ?"
    const [resposta] = await pool.execute(query2,[id])
    
 
    res.status(200).json({mensagem: "filme eliminado com sucesso!"})
  })
 


app.listen(PORT, async ()=>{
    console.log(`O servidor está a rolar na porta ${PORT}`)
try {
    await pool.execute("SELECT 1")
    console.log("Ligada à base de dados")
} catch (error) {
    console.log(error)
}
  
})