const API_URL = 'http://127.0.0.1:5001'



// funcoes da tela de exibir e sumir
function showScreen(screenId) {
    document.querySelectorAll('section').forEach(s => s.classList.add('hidden'))
    //Mostrar tela solicitada
    document.getElementById(screenId).classList.remove('hidden')
}

//cadastro de usuario
const register = async () => {
    let name = document.getElementById('registerName').value 
    let lastName = document.getElementById('registerLastname').value 
    let email = document.getElementById('registerEmail').value
    let department = document.getElementById('registerDepartment').value
    let password = document.getElementById('registerPassword').value
    let passwordConfirm = document.getElementById('registerPasswordConfirm').value


    //validacoes
    if(!name || !lastName || !email || !department || !password || !passwordConfirm) {
        alert('Preencha todos os campos')
        return
    }

    if (!email.includes('@') || !email.includes('.')) {
        alert('Por favor, insira um e-mail válido')
        return
    }

    if (password !== passwordConfirm) {
        alert('As senhas não são iguais')
        return
    }

    if (password.length < 6) {
        alert('A senha deve conter no mínimo 8 caracteres')
        return
    }

    // enviar os dados
    const formData = new FormData();
    formData.append('name', name)
    formData.append('last_name', lastName)
    formData.append('email', email)
    formData.append('department', department)
    formData.append('password', password)

    let url = `${API_URL}/user`

    fetch(url, {
        method: 'post',
        body: formData
    })
    .then((response) => response.json())
    .then((data) => {
        alert('Cadastro realizado com sucesso!')
        // limpar os campos
        document.getElementById('registerName').value = ''
        document.getElementById('registerLastname').value = ''
        document.getElementById('registerEmail').value = ''
        document.getElementById('registerDepartment').value = ''
        document.getElementById('registerPassword').value = ''
        document.getElementById('registerPasswordConfirm').value = ''

        // Voltar para a tela de login
        showScreen('loginScreen')
    })
    .catch((error) => {
        console.error('Error: ', error)
        alert('Erro ao cadastrar! Tente novamente.')
    })
}


// Login usuário
const login = async () => {
    let email = document.getElementById('loginEmail').value
    let password = document.getElementById('loginPassword').value

    if(!email || !password) {
        alert('Preencha o e-mail e senha')
        return
    }

    // buscar usuários para validar
    let url = `${API_URL}/users`

    fetch(url, {
        method: 'get'
    })
    .then((response) => response.json())
    .then((data) => {
        // buscar o usuario pelo email e senha
        const user = data.users.find(u => u.email === email && u.password === password)

        if(user) {
            alert(`Bem vindo(a), ${user.nome}!`)
            showScreen('productsScreen')
            getProducts()
        } else {
            alert('E-mail ou senha incorretos')
        }
    })
    .catch((error) => {
        console.error('Error: ', error)
        alert('Erro ao fazer login')
    })
}

// Logout
const logout = () => {
    // limpar campos de login
    document.getElementById('loginEmail').value = ''
    document.getElementById('loginPassword').value = ''
    showScreen('loginScreen')
}

// Listar produtos
const getProducts = async () => {
    let url = `${API_URL}/products`

    fetch(url, {
        method: 'get'
    })
    .then((response) => response.json())
    .then((data) => {
        const list = document.getElementById('productList')
        list.innerHTML = '' //vai limpar a lista

        if (data.products.length === 0) {
            list.innerHTML = '<div style="color: white; text-align: center; padding: 20px;"> Nenhum Produto cadastrado </div>'
            return
        }
        data.products.forEach(item => {
            insertProduct(item.nome, item.categoria, item.quantidade, item.unidade, item.validade, item.id)
        })
    })
    .catch((error) => {
        console.error('Error: ', error)
        alert('Erro ao carregar produtos')
    })
}


// Adicionar Produto
const addProduct = async () => {
    let name = document.getElementById('productName').value
    let category = document.getElementById('productCategory').value
    let quantity = document.getElementById('productQuantity').value
    let unit = document.getElementById('productUnit').value
    let expiration = document.getElementById('productExpiration').value

    if (!name || !category || !quantity || !unit || !expiration) {
        alert('Preencha os campos')
        return
    }

    if (quantity <= 0) {
        alert('A quantidade deve ser maior que zero')
        return 
    }

    console.log('Enviando produto:', { name, category, quantity, unit, expiration })

    const formData = new FormData()
    formData.append('name', name)
    formData.append('category', category)
    formData.append('quantity', quantity)
    formData.append('unit', unit)
    formData.append('expiration_date', expiration)

    let url = `${API_URL}/product`

    fetch(url, {
        method: 'post',
        body: formData
    })
    .then((response) => response.json())
    .then((data) => {
        alert('Produto adicionado com sucesso')
        document.getElementById('productName').value = ''
        document.getElementById('productCategory').value = ''
        document.getElementById('productQuantity').value = ''
        document.getElementById('productUnit').value = ''
        document.getElementById('productExpiration').value = ''
        
        //recarregar a lista
        getProducts()
    })
    .catch((error) => {
        console.error('Error: ', error)
        alert('Erro ao adicionar produto')
    })
}


// Inserir produto na lista
const insertProduct = (name, category, quantity, unit, expiration, id) => {
    let list = document.getElementById('productList')

    const formatDate = (dateStr) => {
        if (!dateStr) return ''
        const date = new Date(dateStr)
        return date.toLocaleDateString('pt-BR')
    }

    let div = document.createElement('div')
    div.className = 'product-item'
    div.innerHTML = `
      <div>
            <strong style="color: #1a73e8;">${name}</strong>
            <span style="color: #34a853; font-weight: bold; margin-left: 10px;">
                ${quantity} ${unit}
            </span>
            <div style="font-size: 13px; color: #555; margin-top: 3px;">
                ${category} | Validade: ${formatDate(expiration)}
            </div>
        </div>
        <div>
            <button onclick="deleteProduct('${name}')" class="btn-delete">Excluir</button>
        </div>
    `
    list.appendChild(div)
}

// excluir produto
const deleteProduct = (name) => {
    if (!confirm(`Tem certeza que deseja excluir "${name}"?`)) {
        return
    }

    let url = `${API_URL}/product?name=${name}`

    fetch(url, {
        method: 'delete'
    })
    .then((response) => {
        if (!response.ok) {
            return response.json().then(err => {throw err})
        }
        return response.json()
    })
    .then((data) => {
        alert('Produto Excluído com sucesso')
        getProducts()
    })
    .catch((error) => {
        console.error('Error: ', error)
        alert('Erro ao excluir produto')
    })
}

showScreen('loginScreen')


//adcionar evento para o enter
document.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        const activeScreen = document.querySelector('section:not(.hidden)')
        if (activeScreen) {
            if (activeScreen.id === 'loginScreen') login()
            else if (activeScreen.id === 'registerScreen') register()
            else if (activeScreen.id === 'productsScreen') addProduct()
        }
    }
})