
// Financial Freedom Calculator Web Component
class FinancialCalculator extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    width: 100%;
                    container-type: inline-size;
                }

                .calculator-container {
                    background: var(--card-bg);
                    padding: 2.5rem;
                    border-radius: 15px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2), 0 0 20px var(--glow-color, #00b4d8) inset;
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 2rem;
                    width: 100%;
                }

                @container (min-width: 900px) {
                    .calculator-container {
                        grid-template-columns: 1fr 1fr;
                    }
                }

                .input-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1.5rem;
                }

                .input-group {
                    display: flex;
                    flex-direction: column;
                }

                label {
                    font-weight: 600;
                    margin-bottom: 0.5rem;
                    color: var(--accent-color);
                }

                input {
                    background: var(--primary-color);
                    color: var(--text-color);
                    border: 2px solid var(--secondary-color);
                    border-radius: 8px;
                    padding: 0.8rem 1rem;
                    font-size: 1rem;
                    transition: all 0.3s ease;
                }

                input:focus {
                    outline: none;
                    border-color: var(--glow-color);
                    box-shadow: 0 0 10px var(--glow-color);
                }

                button {
                    grid-column: 1 / -1;
                    padding: 1rem;
                    border: none;
                    border-radius: 8px;
                    background: var(--accent-color);
                    color: var(--primary-color);
                    font-size: 1.2rem;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 0 5px 15px rgba(0, 180, 216, 0.4);
                }

                button:hover, button:focus {
                    transform: translateY(-3px);
                    box-shadow: 0 8px 25px rgba(0, 180, 216, 0.6);
                }

                .results {
                    grid-column: 1 / -1;
                    text-align: center;
                    font-size: 1.5rem;
                    font-weight: 600;
                    margin-top: 1rem;
                }

                #visualization {
                    min-height: 400px;
                    width: 100%;
                    border-radius: 10px;
                    background-color: var(--primary-color);
                    border: 2px solid var(--secondary-color);
                }

            </style>

            <div class="calculator-container">
                <div class="input-form">
                    <div class="input-grid">
                        <div class="input-group">
                            <label for="currentAge">Current Age (Years)</label>
                            <input type="number" id="currentAge" value="30">
                        </div>
                        <div class="input-group">
                            <label for="retirementAge">Retirement Age (Years)</label>
                            <input type="number" id="retirementAge" value="65">
                        </div>
                        <div class="input-group">
                            <label for="currentSavings">Current Savings ($)</label>
                            <input type="number" id="currentSavings" value="50000">
                        </div>
                        <div class="input-group">
                            <label for="monthlyContribution">Monthly Contribution ($)</label>
                            <input type="number" id="monthlyContribution" value="500">
                        </div>
                        <div class="input-group">
                            <label for="investmentReturn">Est. Annual Return (%)</label>
                            <input type="number" id="investmentReturn" value="7">
                        </div>
                        <div class="input-group">
                            <label for="inflationRate">Est. Inflation Rate (%)</label>
                            <input type="number" id="inflationRate" value="3">
                        </div>
                    </div>
                    <button id="calculateBtn">Calculate & Visualize</button>
                    <div class="results" id="results">Your results will appear here.</div>
                </div>
                 <div id="visualization"></div>
            </div>
        `;

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.bars = new THREE.Group();
        this.scene.add(this.bars);
    }

    connectedCallback() {
        this.visualizationContainer = this.shadowRoot.querySelector('#visualization');
        this.calculateBtn = this.shadowRoot.querySelector('#calculateBtn');

        this.calculateBtn.addEventListener('click', () => this.calculateAndVisualize());

        this.initThree();
        this.animate();
    }

    initThree() {
        const width = this.visualizationContainer.clientWidth;
        const height = this.visualizationContainer.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
        this.renderer.setClearColor(0x0a2e36); 

        this.visualizationContainer.appendChild(this.renderer.domElement);

        this.camera.position.z = 30;
        this.camera.position.y = 15;
        this.camera.lookAt(0, 10, 0);
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 7.5);
        this.scene.add(directionalLight);
    }

    calculateAndVisualize() {
        const currentAge = parseInt(this.shadowRoot.querySelector('#currentAge').value);
        const retirementAge = parseInt(this.shadowRoot.querySelector('#retirementAge').value);
        const currentSavings = parseFloat(this.shadowRoot.querySelector('#currentSavings').value);
        const monthlyContribution = parseFloat(this.shadowRoot.querySelector('#monthlyContribution').value);
        const investmentReturn = parseFloat(this.shadowRoot.querySelector('#investmentReturn').value) / 100;
        const inflationRate = parseFloat(this.shadowRoot.querySelector('#inflationRate').value) / 100;

        const yearsToRetirement = retirementAge - currentAge;
        const monthlyReturn = investmentReturn / 12;
        const annualContribution = monthlyContribution * 12;

        const savingsData = [];
        let futureValue = currentSavings;

        for (let i = 0; i < yearsToRetirement; i++) {
            futureValue = (futureValue + annualContribution) * (1 + investmentReturn);
            savingsData.push(futureValue);
        }

        const finalValue = futureValue;
        const finalValueInTodayDollars = finalValue / Math.pow(1 + inflationRate, yearsToRetirement);

        const resultsEl = this.shadowRoot.querySelector('#results');
        resultsEl.innerHTML = `
            At retirement, you will have an estimated 
            <strong>$${finalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong>.
            <br>
            In today's dollars, that's worth 
            <strong>$${finalValueInTodayDollars.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong>.
        `;

        this.updateVisualization(savingsData, yearsToRetirement);
    }

    updateVisualization(data, years) {
        this.bars.clear();

        const maxValue = Math.max(...data);
        const barWidth = 2;
        const barDepth = 2;
        const gap = 1;

        const material = new THREE.MeshStandardMaterial({ 
            color: 0x00b4d8, 
            metalness: 0.5, 
            roughness: 0.5 
        });

        data.forEach((value, index) => {
            const barHeight = (value / maxValue) * 30; // Scale height
            const geometry = new THREE.BoxGeometry(barWidth, barHeight, barDepth);
            const bar = new THREE.Mesh(geometry, material);

            const x = (index - (years - 1) / 2) * (barWidth + gap);
            bar.position.set(x, barHeight / 2, 0);
            this.bars.add(bar);
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        this.bars.rotation.y += 0.005;

        this.renderer.render(this.scene, this.camera);
    }
}

customElements.define('financial-calculator', FinancialCalculator);
