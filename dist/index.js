#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const courierService_1 = require("./courierService");
class CLI {
    constructor() {
        this.courierService = new courierService_1.CourierService();
        this.courierService.initializeFallbackData();
    }
    async run() {
        const args = process.argv.slice(2);
        if (args.includes('--test')) {
            await this.runTestQueries();
            return;
        }
        if (args.length === 0) {
            this.showUsage();
            return;
        }
        try {
            const query = this.parseArgs(args);
            const result = await this.courierService.processQuery(query);
            console.log(JSON.stringify(result, null, 2));
        }
        catch (error) {
            console.error('Error:', error instanceof Error ? error.message : error);
            process.exit(1);
        }
    }
    parseArgs(args) {
        const query = {
            intent: 'both',
            mode: 'road'
        };
        for (let i = 0; i < args.length; i++) {
            const arg = args[i];
            const nextArg = args[i + 1];
            switch (arg) {
                case '--origin':
                case '-o':
                    query.origin = nextArg;
                    i++;
                    break;
                case '--destination':
                case '-d':
                    query.destination = nextArg;
                    i++;
                    break;
                case '--weight':
                case '-w':
                    query.weight = parseFloat(nextArg);
                    i++;
                    break;
                case '--pickup-time':
                case '-t':
                    query.pickupTime = nextArg;
                    i++;
                    break;
                case '--mode':
                case '-m':
                    query.mode = nextArg;
                    i++;
                    break;
                case '--intent':
                case '-i':
                    query.intent = nextArg;
                    i++;
                    break;
                case '--rain':
                    query.userMentionedWeather = { ...query.userMentionedWeather, rain: true };
                    break;
                case '--heavy-rain':
                    query.userMentionedWeather = { ...query.userMentionedWeather, heavyRain: true };
                    break;
            }
        }
        if (!query.origin || !query.destination) {
            throw new Error('Origin and destination are required');
        }
        return query;
    }
    showUsage() {
        console.log(`
Usage: npm run dev -- [options]

Options:
  -o, --origin <city>        Origin city (required)
  -d, --destination <city>   Destination city (required)
  -w, --weight <kg>          Weight in kg (optional)
  -t, --pickup-time <time>   Pickup time (YYYY-MM-DD HH:mm) (optional)
  -m, --mode <mode>          Transport mode: road|air (default: road)
  -i, --intent <intent>      Query intent: rate|eta|both (default: both)
  --rain                     Mention rain conditions
  --heavy-rain               Mention heavy rain conditions
  --test                     Run test queries

Examples:
  npm run dev -- -o Delhi -d Mumbai -w 10
  npm run dev -- -o Chennai -d Bengaluru -m air -w 5
  npm run dev -- --test
    `);
    }
    async runTestQueries() {
        console.log('Running 20 test queries...\n');
        const testQueries = [
            // Known lanes
            { intent: 'both', mode: 'road', origin: 'Delhi', destination: 'Mumbai', weight: 10 },
            { intent: 'both', mode: 'road', origin: 'Mumbai', destination: 'Ludhiana', weight: 5 },
            { intent: 'both', mode: 'road', origin: 'Chennai', destination: 'Bengaluru', weight: 8 },
            // Air mode
            { intent: 'both', mode: 'air', origin: 'Delhi', destination: 'Chennai', weight: 3 },
            { intent: 'both', mode: 'air', origin: 'Mumbai', destination: 'Kolkata', weight: 7 },
            // Weather conditions
            { intent: 'both', mode: 'road', origin: 'Mumbai', destination: 'Pune', weight: 4, userMentionedWeather: { rain: true } },
            { intent: 'both', mode: 'road', origin: 'Guwahati', destination: 'Delhi', weight: 6, userMentionedWeather: { heavyRain: true } },
            { intent: 'both', mode: 'road', origin: 'Kochi', destination: 'Bengaluru', weight: 2, userMentionedWeather: { heavyRain: true } },
            // ODA surcharge (non-metro destinations)
            { intent: 'both', mode: 'road', origin: 'Delhi', destination: 'Shimla', weight: 5 },
            { intent: 'both', mode: 'road', origin: 'Mumbai', destination: 'Udaipur', weight: 3 },
            // Different pickup times
            { intent: 'both', mode: 'road', origin: 'Hyderabad', destination: 'Mumbai', weight: 12, pickupTime: '2024-01-15 17:30' },
            { intent: 'both', mode: 'air', origin: 'Delhi', destination: 'Bengaluru', weight: 4, pickupTime: '2024-01-15 15:00' },
            // Rate only queries
            { intent: 'rate', mode: 'road', origin: 'Kolkata', destination: 'Chennai', weight: 15 },
            { intent: 'rate', mode: 'air', origin: 'Pune', destination: 'Ahmedabad', weight: 2 },
            // ETA only queries
            { intent: 'eta', mode: 'road', origin: 'Jaipur', destination: 'Delhi', weight: 0 },
            { intent: 'eta', mode: 'air', origin: 'Chandigarh', destination: 'Mumbai', weight: 0 },
            // Long distance fallback rates
            { intent: 'both', mode: 'road', origin: 'Delhi', destination: 'Kochi', weight: 8 },
            { intent: 'both', mode: 'road', origin: 'Mumbai', destination: 'Guwahati', weight: 6 },
            // Mixed scenarios
            { intent: 'both', mode: 'road', origin: 'Srinagar', destination: 'Chennai', weight: 4, userMentionedWeather: { rain: true } },
            { intent: 'both', mode: 'air', origin: 'Ludhiana', destination: 'Kochi', weight: 9, pickupTime: '2024-01-15 14:30' }
        ];
        for (let i = 0; i < testQueries.length; i++) {
            try {
                console.log(`Query ${i + 1}:`);
                const result = await this.courierService.processQuery(testQueries[i]);
                console.log(JSON.stringify(result, null, 2));
                console.log('---\n');
            }
            catch (error) {
                console.error(`Error in query ${i + 1}:`, error);
                console.log('---\n');
            }
        }
    }
}
// Run CLI if this file is executed directly
if (require.main === module) {
    const cli = new CLI();
    cli.run().catch((error) => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
}
