export declare const env: {
    allowRemoteModels: boolean;
    allowLocalModels: boolean;
    localModelPath: string;
    backends: {
        onnx: {
            wasm: {
                wasmPaths: string;
                numThreads: number;
            };
        };
    };
};
export declare function pipeline(): never;
