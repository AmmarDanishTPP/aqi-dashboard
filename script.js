document.addEventListener('DOMContentLoaded', async () => {
    
    const statusBadge = document.getElementById('api-status');
    const totalSampelEl = document.getElementById('total-sampel');
    const purataAqiEl = document.getElementById('purata-aqi');
    const chartCanvas = document.getElementById('aqiChart');

    const API_BASE_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';
    const params = new URLSearchParams({
        latitude: 3.14,
        longitude: 101.69,
        hourly: 'us_aqi',
        timezone: 'Asia/Kuala_Lumpur'
    });

    const formatMasa12Jam = (tarikhISO) => {
        const date = new Date(tarikhISO);
        let jamAsli = date.getHours();
        const minit = date.getMinutes().toString().padStart(2, '0');
        let tempoh = "PG"; 

        if (jamAsli === 0) { jamAsli = 12; } 
        else if (jamAsli === 12) { tempoh = "PTG"; } 
        else if (jamAsli > 12) { jamAsli -= 12; tempoh = "PTG"; }
        
        const jamFormat = jamAsli.toString().padStart(2, '0');
        return `${jamFormat}:${minit} ${tempoh}`;
    };

    const formatTarikhLengkap = (tarikhISO) => {
        const date = new Date(tarikhISO);
        const hari = date.getDate().toString().padStart(2, '0');
        const bulanArray = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];
        const bulan = bulanArray[date.getMonth()];
        const tahun = date.getFullYear();
        const masa = formatMasa12Jam(tarikhISO);
        
        return `${hari} ${bulan} ${tahun}, ${masa}`;
    };

    try {
        statusBadge.innerHTML = "<strong>Status:</strong> Sedang Memuatkan...";
        statusBadge.className = 'status-badge';

        const response = await fetch(`${API_BASE_URL}?${params.toString()}`, {
            method: 'GET',
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) throw new Error(`Ralat HTTP! Status: ${response.status}`);

        const data = await response.json();

        statusBadge.innerHTML = "<strong>Status:</strong> Data Sedia Dipaparkan";
        statusBadge.classList.add('connected');

        // Ambil 24 data pertama (1 hari)
        const times = data.hourly.time.slice(0, 24);
        const aqiValues = data.hourly.us_aqi.slice(0, 24);

        totalSampelEl.textContent = aqiValues.length;
        const jumlahAqi = aqiValues.reduce((sum, value) => sum + value, 0);
        const purataAqi = (jumlahAqi / aqiValues.length).toFixed(1);
        purataAqiEl.textContent = purataAqi;

        new Chart(chartCanvas, {
            type: 'line',
            data: {
                labels: times.map(time => formatMasa12Jam(time)),
                datasets: [{
                    label: 'Indeks Kualiti Udara (US AQI)',
                    data: aqiValues,
                    borderColor: '#2c5364',
                    backgroundColor: 'rgba(44, 83, 100, 0.15)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: '#2c5364'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: true, position: 'top' },
                    tooltip: {
                        callbacks: {
                            // Tunjuk tarikh dan masa penuh semasa hover
                            title: function(tooltipItems) {
                                const index = tooltipItems[0].dataIndex;
                                return formatTarikhLengkap(times[index]);
                            }
                        }
                    }
                },
                scales: {
                    x: { 
                        title: { display: true, text: 'Masa/Tarikh', font: { weight: 'bold', size: 14 } },
                        ticks: {
                            maxRotation: 45, // Teks menyerong 45 darjah
                            minRotation: 45,
                            autoSkip: false, 
                            maxTicksLimit: 24
                        }
                    },
                    y: { 
                        beginAtZero: true,
                        max: 180, // Hadkan paksi Y maksima 180
                        title: { display: true, text: 'Nilai AQI', font: { weight: 'bold' } } 
                    }
                }
            }
        });

    } catch (error) {
        console.error('Ralat Rangkaian:', error);
        
        statusBadge.innerHTML = "<strong>Status:</strong> Sambungan Gagal";
        statusBadge.classList.add('error');
        
        totalSampelEl.textContent = 'X';
        purataAqiEl.textContent = 'X';
    }

});