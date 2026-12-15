import {get_encoding} from "tiktoken";


const encoderForGpt2 = get_encoding("gpt2");


const encoded = encoderForGpt2.encode("Hello, world!");

console.log(encoded); // Output: [15496, 11, 995,0]


const decoded = encoderForGpt2.decode(encoded);

console.log(decoded); // Output: "Hello, world!"