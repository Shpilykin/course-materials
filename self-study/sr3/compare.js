async function loadPost(url) {
   try {
    const response = await fetch(url,{
    signal: AbortSignal.timeout(5000)});
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`); 
    }
        const data = await response.json(); 
    
    return data;
    } catch (error) {
        console.error('Error fetching post:', error.message);
        throw error;
    }
}
const urls = [
    'https://jsonplaceholder.typicode.com/posts/1',
    'https://jsonplaceholder.typicode.com/users/1',
    'https://jsonplaceholder.typicode.com/todos/1',
];
const badUrl = ['https://jsonplaceholder.typicode.com/posts/999999'];
async function loadSequential() {
    const start = performance.now();
    const results = [];
    for (const url of urls) {

        try {
    const data = await loadPost(url);
    results.push(data);
} catch (error) {
    console.error(`Помилка URL ${url}: ${error.message}`);
}
    }
    const end = performance.now();
    return end - start;
  
}
async function loadParallel() {
    const start = performance.now();
    const results = await Promise.allSettled(
    urls.map(url => loadPost(url)));
    const end = performance.now();

    results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
        console.log(`Запит ${index + 1}: успішний`);
    } else {
        console.log(`Запит ${index + 1}: помилка — ${result.reason.message}`);
    }
});
    return end - start;
  
}

async function runExperiments() {
    const sequentialTimes = [];
    const parallelTimes = [];

    for (let i = 0; i < 3; i++) {
        const sequentialTime = await loadSequential();
        sequentialTimes.push(sequentialTime);

        const parallelTime = await loadParallel();
        parallelTimes.push(parallelTime);
    }

    const sequentialAverage =
        sequentialTimes.reduce((a, b) => a + b, 0) / sequentialTimes.length;

    const parallelAverage =
        parallelTimes.reduce((a, b) => a + b, 0) / parallelTimes.length;

    console.log('Послідовно:', sequentialTimes);
    console.log('Паралельно:', parallelTimes);

    console.log('Середній час (послідовно):', sequentialAverage.toFixed(2), 'мс');
    console.log('Середній час (паралельно):', parallelAverage.toFixed(2), 'мс');
}
runExperiments();

async function main() {
    const sequentialTime = await loadSequential();
    const parallelTime = await loadParallel();
    
    console.log(`Послідовно: ${sequentialTime.toFixed(2)} мс`);
    console.log(`Паралельно: ${parallelTime.toFixed(2)} мс`);
}
main();
async function testErrorHandling() {
    const testUrls = [...urls, badUrl];

    const results = await Promise.allSettled(
        testUrls.map(url => loadPost(url))
    );

    console.log('Перевірка обробки помилок:');
    results.forEach((result, index) => {
        console.log(
            `Запит ${index + 1}: ${result.status}`
        );
    });
}
testErrorHandling();