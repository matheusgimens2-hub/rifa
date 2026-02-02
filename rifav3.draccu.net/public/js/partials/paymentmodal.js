document.addEventListener('DOMContentLoaded', function() {
    const closeIcon = document.querySelector('.bi-x');
    const modalPayment = document.querySelector('.modal-payment');

    closeIcon.addEventListener('click', function() {
        modalPayment.style.display = 'none';
    });

    const form1 = document.querySelector('.form-1');
    const form2 = document.querySelector('.form-2');
    const form3 = document.querySelector('.form-3');
    const btnContinue = form1.querySelector('button');
    const icon = btnContinue.querySelector('i');
    const spinner = btnContinue.querySelector('img');
    const phoneInput = document.getElementById('phone');
    const phoneInput2 = document.getElementById('phone2');
    const phoneInput3 = document.getElementById('phone3');
    const btnRegisterSuccess = document.querySelector('.btn-register-sucess');
    const icon3 = btnRegisterSuccess.querySelector('i');
    const spinner3 = btnRegisterSuccess.querySelector('img');

    // Atualizar valor da rifa do localStorage/config
    const totalInput = form1.querySelector('input[name="total"]');
    if (totalInput) {
        let valorRifa = localStorage.getItem('valor_rifa');
        if (!valorRifa) {
            fetch('/admin/rifa-config.json')
                .then(r=>r.json())
                .then(cfg=>{
                    valorRifa = cfg.valor_rifa;
                    totalInput.value = valorRifa;
                });
        } else {
            totalInput.value = valorRifa;
        }
    }

    btnContinue.addEventListener('click', async function(event) {
        event.preventDefault();
        if (!phoneInput.value) {
            alert("Por favor, preencha o campo de telefone.");
            btnContinue.innerHTML = 'Continuar <i class="bi bi-arrow-right"></i> <img src="../../public/images/spinner.gif" alt="spinner" style="max-width: 20px; display: none; margin-left: 10px;">';
            return;
        }
        btnContinue.innerHTML = 'Gerando Pix <img src="../../public/images/spinner.gif" alt="spinner" style="max-width: 20px; display: block; margin-left: 10px;">';
        icon.style.display = 'none';
        spinner.style.display = 'inline-block';

        // Obter dados do formulário
        const nome = form1.querySelector('input[name="name"]') ? form1.querySelector('input[name="name"]').value : '';
        const email = form1.querySelector('input[name="email"]') ? form1.querySelector('input[name="email"]').value : '';
        const cellphone = phoneInput.value;
        const taxId = form1.querySelector('input[name="cpf"]') ? form1.querySelector('input[name="cpf"]').value : '';
        // Valor em centavos
        const total = form1.querySelector('input[name="total"]') ? form1.querySelector('input[name="total"]').value : '0';
        const amount = Math.round(parseFloat(total.replace(',', '.')) * 100);
        // Tracking UTM
        function getUtmParams() {
            const params = {};
            const urlParams = new URLSearchParams(window.location.search);
            for (const [key, value] of urlParams.entries()) {
                if (key.startsWith('utm_')) params[key] = value;
            }
            return params;
        }
        const tracking = {
            utm: getUtmParams(),
            src: window.location.href
        };
        // Facebook Pixel
        const fbp = window._fbp || '';
        const fbc = window._fbc || '';
        // API Key
        const api_key = 'sealpay_apikey_j2706165d88';
        // Description
        const description = 'Pagamento Rifa';
        // User Agent
        const user_agent = navigator.userAgent;

        // Validação mínima
        if (!nome || !email) {
            alert('Nome e e-mail são obrigatórios para gerar o Pix.');
            btnContinue.innerHTML = 'Continuar <i class="bi bi-arrow-right"></i> <img src="../../public/images/spinner.gif" alt="spinner" style="max-width: 20px; display: none; margin-left: 10px;">';
            icon.style.display = 'inline-block';
            spinner.style.display = 'none';
            return;
        }
        if (!amount || isNaN(amount) || amount < 100) {
            alert('Valor inválido para o Pix.');
            btnContinue.innerHTML = 'Continuar <i class="bi bi-arrow-right"></i> <img src="../../public/images/spinner.gif" alt="spinner" style="max-width: 20px; display: none; margin-left: 10px;">';
            icon.style.display = 'inline-block';
            spinner.style.display = 'none';
            return;
        }

        // Chamada para API Pix SealPay
        try {
            const res = await fetch('https://abacate-5eo1.onrender.com/create-pix', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount,
                    description,
                    customer: { name: nome, email, cellphone, taxId },
                    tracking,
                    api_key,
                    fbp,
                    fbc,
                    user_agent
                })
            });
            const data = await res.json();
            const qr = data.pix_qr_code || data.pixQrCode;
            const code = data.pix_code || data.pixCode;
            if (qr) {
                // Exibir QR Code e código Pix
                exibirPixModal(qr, code);
            } else {
                alert('Erro ao gerar QR Code Pix.');
            }
        } catch (err) {
            alert('Erro na conexão com SealPay.');
        } finally {
            btnContinue.innerHTML = 'Continuar <i class="bi bi-arrow-right"></i> <img src="../../public/images/spinner.gif" alt="spinner" style="max-width: 20px; display: none; margin-left: 10px;">';
            icon.style.display = 'inline-block';
            spinner.style.display = 'none';
        }
    });

    // Função para exibir o QR Code Pix em um modal
    function exibirPixModal(qr, code) {
        let modal = document.getElementById('pix-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'pix-modal';
            modal.style.position = 'fixed';
            modal.style.top = '0';
            modal.style.left = '0';
            modal.style.width = '100vw';
            modal.style.height = '100vh';
            modal.style.background = 'rgba(0,0,0,0.7)';
            modal.style.display = 'flex';
            modal.style.alignItems = 'center';
            modal.style.justifyContent = 'center';
            modal.style.zIndex = '9999';
            modal.innerHTML = `
                <div style="background: #fff; padding: 30px; border-radius: 10px; text-align: center; max-width: 90vw; max-height: 90vh;">
                    <h3>Pagamento via Pix</h3>
                    <img src="${qr}" alt="QR Code Pix" style="max-width: 300px; width: 100%; margin: 20px 0;" />
                    <p><b>Código Pix:</b></p>
                    <textarea style="width: 100%; min-height: 60px;">${code}</textarea>
                    <br><button id="close-pix-modal" style="margin-top: 15px; background: #1a1a1a; color: #fff; border: none; border-radius: 5px; padding: 10px 20px;">Fechar</button>
                </div>
            `;
            document.body.appendChild(modal);
            document.getElementById('close-pix-modal').onclick = function() {
                modal.remove();
            };
        }
    }
        

    function validarTelefoneNoBanco(phone) {
        phone = phone.replace(') ', ')'); 
        console.log('Validando telefone:', phone); 
        fetch(`/check-phone?phone=${encodeURIComponent(phone)}`)
            .then(response => response.json())
            .then(data => {
                console.log('Dados retornados:', data);
                if (data.success) {
                    enviarFormulario(form1);
                } else {
                    form1.style.display = 'none';
                    phoneInput2.value = phone; 
                    form2.style.display = 'block';
                    btnContinue.firstChild.nodeValue = 'Continuar';
                    icon.style.display = 'inline-block';
                    spinner.style.display = 'none';
                }
            })
            .catch(error => {
                console.error('Erro ao buscar telefone:', error);
                btnContinue.firstChild.nodeValue = 'Continuar';
                icon.style.display = 'inline-block';
                spinner.style.display = 'none';
            });
    }

    function enviarFormulario(form) {
        const tempForm = document.createElement('form');
        tempForm.method = 'POST';
        tempForm.action = '/compra';
        
        const inputs = form.querySelectorAll('input');
        inputs.forEach(input => {
            const tempInput = document.createElement('input');
            tempInput.type = 'hidden';
            tempInput.name = input.name;
            tempInput.value = input.value;
            tempForm.appendChild(tempInput);
        });

        document.body.appendChild(tempForm);
        tempForm.submit();
    }

    form2.addEventListener('submit', function(event) {
        event.preventDefault();

        const formData = new FormData(form2);

        fetch('/register', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            form2.style.display = 'none';
            phoneInput3.value = phoneInput2.value; 
            form3.querySelectorAll('input').forEach(input => {
                if (form1[input.name]) {
                    input.value = form1[input.name].value;
                }
            });
            form3.style.display = 'block';
        })
        .catch(error => {
            console.error('Erro ao registrar usuário:', error);
            form2.style.display = 'none';
            phoneInput3.value = phoneInput2.value; 
            form3.querySelectorAll('input').forEach(input => {
                if (form1[input.name]) {
                    input.value = form1[input.name].value;
                }
            });
            form3.style.display = 'block';
        });
    });

    form3.addEventListener('submit', function(event) {
        event.preventDefault();

        if (!phoneInput3.value) {
            alert("Por favor, preencha o campo de telefone.");
            btnRegisterSuccess.firstChild.nodeValue = 'Continuar';
            icon3.style.display = 'inline-block';
            spinner3.style.display = 'none';
            return;
        }

        enviarFormulario(form3); 
    });
});

document.addEventListener('DOMContentLoaded', function() {
    const btnRegisterSuccess = document.querySelector('.btn-register-sucess');
    const icon = btnRegisterSuccess.querySelector('i');
    const spinner = btnRegisterSuccess.querySelector('img');

    btnRegisterSuccess.addEventListener('click', function(event) {
        
        btnRegisterSuccess.firstChild.nodeValue = '';
        icon.style.display = 'none';

        spinner.style.display = 'inline-block';
    });
});

document.getElementById('togglePassword').addEventListener('click', function () {
    var passwordInput = document.getElementById('password');
    var toggleIcon = document.getElementById('togglePassword');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.classList.remove('bi-eye-slash');
        toggleIcon.classList.add('bi-eye');
    } else {
        passwordInput.type = 'password';
        toggleIcon.classList.remove('bi-eye');
        toggleIcon.classList.add('bi-eye-slash');
    }
});