document.addEventListener('DOMContentLoaded', (event) => {
    const nominalSelect = document.getElementById('jumlah');
    const nominalLainnyaContainer = document.getElementById('nominal-lainnya');
    const nominalLainnyaInput = document.getElementById('jumlah-lain');

    // Logic untuk menampilkan/menyembunyikan input nominal lainnya
    nominalSelect.addEventListener('change', function() {
        if (this.value === '0') {
            nominalLainnyaContainer.style.display = 'block';
            nominalLainnyaInput.setAttribute('required', 'required');
            nominalLainnyaInput.focus();
        } else {
            nominalLainnyaContainer.style.display = 'none';
            nominalLainnyaInput.removeAttribute('required');
        }
    });

    document.getElementById('donation-form').addEventListener('submit', async function(event) {
        event.preventDefault();

        const nama = document.getElementById('nama').value;
        const email = document.getElementById('email').value;
        let jumlah;

        if (nominalSelect.value === '0') {
            jumlah = nominalLainnyaInput.value;
        } else {
            jumlah = nominalSelect.value;
        }

        if (parseInt(jumlah) < 10000) {
            alert('Nominal donasi minimal adalah Rp 10.000.');
            return;
        }
        
        const donationData = {
            nama: nama,
            email: email,
            jumlah: parseInt(jumlah)
        };

        try {
            // URL backend lu saat testing lokal
            const backendUrl = 'http://localhost:3000'; 
            const response = await fetch(`${backendUrl}/create-transaction`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(donationData)
            });

            const { token } = await response.json(); 

            // Membuka popup pembayaran Midtrans
            snap.pay(token, {
                onSuccess: function(result) {
                    alert("Donasi berhasil, terima kasih!");
                    console.log(result);
                },
                onPending: function(result) {
                    alert("Pembayaran Anda sedang menunggu konfirmasi.");
                    console.log(result);
                },
                onError: function(result) {
                    alert("Pembayaran gagal!");
                    console.log(result);
                },
                onClose: function() {
                    alert('Anda menutup popup pembayaran.');
                }
            });

        } catch (error) {
            console.error('Error saat memproses donasi:', error);
            alert('Terjadi kesalahan. Silakan coba lagi.');
        }
    });
});