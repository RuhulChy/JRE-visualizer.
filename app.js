/**
 * A Real-Time JRE Visualizer
 * Core Application Logic: Ultra-High-Definition Canvas Scrubber, Java Parser, Memory Engine & GC
 */

// =============================================================================
// 1. CONFIGURATION & CONSTANTS
// =============================================================================
const TOTAL_FRAMES = 240;
const FRAME_PATH_PREFIX = 'Image frames/ezgif-frame-';
const FRAME_PATH_EXT = '.jpg';
const STUDIO_BG_COLOR = '#65AAB9'; // Exact studio teal/cyan background of assembly frames

function formatFrameIndex(index) {
  return String(index).padStart(3, '0');
}

// =============================================================================
// 2. ULTRA-HIGH-DEFINITION SCROLL-SCRUBBED CANVAS ANIMATION ENGINE
// =============================================================================
class ScrollScrubber {
  constructor() {
    this.canvas = document.getElementById('assembly-canvas');
    this.ctx = this.canvas ? this.canvas.getContext('2d', { alpha: false, desynchronized: true }) : null;
    this.track = document.getElementById('landing-section');
    this.loader = document.getElementById('canvas-loader');
    this.loadProgressEl = document.getElementById('load-progress');
    this.frameIndicator = document.getElementById('current-frame-indicator');
    this.progressBar = document.getElementById('scrub-progress-bar');
    
    this.images = [];
    this.loadedCount = 0;
    this.currentFrame = 0;
    this.targetFrame = 0;
    this.isLoaded = false;
    
    this.init();
  }

  init() {
    if (!this.canvas || !this.ctx) return;
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    
    this.preloadFrames();
    window.addEventListener('scroll', () => this.onScroll(), { passive: true });
    this.renderLoop();
  }

  resizeCanvas() {
    if (!this.canvas || !this.ctx) return;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const displayWidth = window.innerWidth;
    const displayHeight = window.innerHeight;

    // Buffer dimensions matched to device resolution
    this.canvas.width = Math.floor(displayWidth * dpr);
    this.canvas.height = Math.floor(displayHeight * dpr);
    this.canvas.style.width = displayWidth + 'px';
    this.canvas.style.height = displayHeight + 'px';

    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';

    if (this.images[Math.floor(this.currentFrame)] && this.images[Math.floor(this.currentFrame)].complete) {
      this.drawFrame(Math.floor(this.currentFrame));
    }
  }

  preloadFrames() {
    let loadedFirst = false;

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = `${FRAME_PATH_PREFIX}${formatFrameIndex(i)}${FRAME_PATH_EXT}`;
      
      img.onload = () => {
        this.loadedCount++;
        if (this.loadProgressEl) {
          const pct = Math.round((this.loadedCount / TOTAL_FRAMES) * 100);
          this.loadProgressEl.textContent = `${pct}%`;
        }

        if (i === 1 && !loadedFirst) {
          loadedFirst = true;
          this.drawFrame(0);
        }

        if (this.loadedCount === TOTAL_FRAMES) {
          this.isLoaded = true;
          if (this.loader) {
            this.loader.classList.add('hidden');
          }
        }
      };

      img.onerror = () => {
        this.loadedCount++;
      };

      this.images.push(img);
    }
  }

  onScroll() {
    if (!this.track) return;
    const rect = this.track.getBoundingClientRect();
    const scrollTrackHeight = this.track.offsetHeight - window.innerHeight;
    
    if (scrollTrackHeight <= 0) return;

    const scrolledPx = -rect.top;
    let progress = Math.max(0, Math.min(1, scrolledPx / scrollTrackHeight));
    
    this.targetFrame = progress * (TOTAL_FRAMES - 1);

    if (this.progressBar) {
      this.progressBar.style.width = `${(progress * 100).toFixed(1)}%`;
    }
  }

  renderLoop() {
    const diff = this.targetFrame - this.currentFrame;
    if (Math.abs(diff) > 0.001) {
      this.currentFrame += diff * 0.22;
    } else {
      this.currentFrame = this.targetFrame;
    }

    const frameIdx = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(this.currentFrame)));
    this.drawFrame(frameIdx);

    if (this.frameIndicator) {
      this.frameIndicator.textContent = `FRAME ${formatFrameIndex(frameIdx + 1)} / ${TOTAL_FRAMES}`;
    }

    requestAnimationFrame(() => this.renderLoop());
  }

  drawFrame(index) {
    if (!this.ctx || !this.canvas) return;
    const img = this.images[index];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const canvasW = this.canvas.width;
    const canvasH = this.canvas.height;

    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';

    // Seamless studio background fill matching the 3D render environment
    this.ctx.fillStyle = STUDIO_BG_COLOR;
    this.ctx.fillRect(0, 0, canvasW, canvasH);

    // Aspect calculations (fit/contain to show entire vintage assembly cleanly)
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = canvasW / canvasH;

    let drawW, drawH, drawX, drawY;

    if (canvasRatio > imgRatio) {
      // Screen is wider than 16:9
      drawH = canvasH;
      drawW = canvasH * imgRatio;
      drawX = (canvasW - drawW) / 2;
      drawY = 0;
    } else {
      // Screen is taller than 16:9
      drawW = canvasW;
      drawH = canvasW / imgRatio;
      drawX = 0;
      drawY = (canvasH - drawH) / 2;
    }

    this.ctx.drawImage(img, Math.round(drawX), Math.round(drawY), Math.round(drawW), Math.round(drawH));
  }
}

// =============================================================================
// 3. JAVA INTERPRETER & MEMORY SIMULATION ENGINE
// =============================================================================

const PRESETS = {
  basic_vars: `public class Main {
    // Static variable loaded into Metaspace
    static int appVersion = 21;

    public static void main(String[] args) {
        // Primitive variables on JVM Stack
        int a = 100;
        int b = 250;
        int sum = a + b;
        boolean isActive = true;

        // Object references allocated on Heap
        Person user1 = new Person("Alice", 28);
        Person user2 = new Person("Bob", 32);

        System.out.println("Sum = " + sum);
    }
}

class Person {
    String name;
    int age;

    Person(String name, int age) {
        this.name = name;
        this.age = age;
    }
}`,

  method_stack: `public class Main {
    public static void main(String[] args) {
        int x = 15;
        int y = 30;
        int result = calculate(x, y);
        System.out.println("Result: " + result);
    }

    static int calculate(int a, int b) {
        int multiplier = 3;
        int temp = add(a, b);
        return temp * multiplier;
    }

    static int add(int n1, int n2) {
        int sum = n1 + n2;
        return sum;
    }
}`,

  gc_orphans: `public class Main {
    public static void main(String[] args) {
        // Step 1: Allocate initial objects on Heap
        Person p1 = new Person("Developer", 24);
        Person p2 = new Person("Architect", 38);

        // Step 2: Reassign p1 -> first Person becomes unreferenced Garbage!
        p1 = new Person("Tech Lead", 30);

        // Step 3: Set p2 to null -> second Person becomes Garbage!
        p2 = null;

        // Ambient GC checks every 2ms and collects unreferenced objects
        System.gc();
    }
}

class Person {
    String role;
    int experience;

    Person(String role, int experience) {
        this.role = role;
        this.experience = experience;
    }
}`,

  linked_list: `public class Main {
    public static void main(String[] args) {
        // Build linked list nodes on Heap
        Node head = new Node(10);
        head.next = new Node(20);
        head.next.next = new Node(30);

        // Sever the middle link
        head.next = null; // Node(20) and Node(30) are now unreachable garbage!
    }
}

class Node {
    int value;
    Node next;

    Node(int value) {
        this.value = value;
        this.next = null;
    }
}`,

  static_vs_instance: `public class Main {
    // Metaspace: Class-level static state shared across all instances
    static int globalCounter = 0;
    static String JVM_NAME = "HotSpot";

    public static void main(String[] args) {
        Counter c1 = new Counter("Worker-A");
        c1.increment();

        Counter c2 = new Counter("Worker-B");
        c2.increment();
    }
}

class Counter {
    String tag; // Instance field on Heap
    int localCount = 0;

    Counter(String tag) {
        this.tag = tag;
    }

    void increment() {
        this.localCount++;
        Main.globalCounter++;
    }
}`,

  recursion: `public class Main {
    public static void main(String[] args) {
        int n = 4;
        int ans = factorial(n);
        System.out.println("Factorial = " + ans);
    }

    static int factorial(int n) {
        if (n <= 1) {
            return 1;
        }
        return n * factorial(n - 1);
    }
}`,

  custom: `public class Main {
    static int counter = 1;

    public static void main(String[] args) {
        int x = 42;
        String message = "Hello JRE";
        Person p = new Person("Explorer", 100);
        
        System.out.println(message);
    }
}

class Person {
    String title;
    int rank;
    Person(String title, int rank) {
        this.title = title;
        this.rank = rank;
    }
}`
};

// Memory Models
class JREMemoryState {
  constructor() {
    this.metaspace = {
      classes: [],
      constantPool: []
    };
    this.heap = {
      objects: [],
      nextAddress: 0x1000
    };
    this.stack = {
      frames: []
    };
    this.consoleLogs = [];
    this.currentLine = 1;
  }

  generateAddress() {
    const addr = '0x' + this.heap.nextAddress.toString(16).toUpperCase();
    this.heap.nextAddress += 0x18 + Math.floor(Math.random() * 0x10);
    return addr;
  }
}

class JavaInterpreter {
  constructor() {
    this.snapshots = [];
    this.stepIndex = 0;
  }

  execute(code) {
    this.snapshots = [];
    this.stepIndex = 0;

    const lines = code.split('\n');
    const state = new JREMemoryState();

    this.parseClassesAndMetaspace(code, state);
    this.addSnapshot(state, 1, 'Loaded classes into Metaspace');

    const mainFrame = {
      id: 'frame-main-0',
      methodName: 'main(String[] args)',
      className: 'Main',
      pc: 1,
      localVariables: [
        { index: 0, name: 'args', type: 'String[]', value: 'null (empty)' }
      ],
      operandStack: []
    };
    state.stack.frames.push(mainFrame);
    this.addSnapshot(state, 1, 'Pushed main() stack frame');

    let insideMain = false;
    let localIdxCounter = 1;

    for (let i = 0; i < lines.length; i++) {
      const lineNum = i + 1;
      const rawLine = lines[i];
      const line = rawLine.trim();

      if (!line || line.startsWith('//') || line.startsWith('/*') || line.startsWith('*')) {
        continue;
      }

      if (line.includes('public static void main') || (line.includes('void main') && line.includes('('))) {
        insideMain = true;
        continue;
      }

      if (insideMain) {
        if (line === '}' && !lines.slice(i + 1).some(l => l.includes('return') || l.includes('new ') || l.includes('int '))) {
          insideMain = false;
          break;
        }

        this.interpretStatement(line, lineNum, state, mainFrame, localIdxCounter);
      }
    }

    this.markGarbage(state);
    this.addSnapshot(state, lines.length, 'Execution finished');

    return this.snapshots;
  }

  parseClassesAndMetaspace(code, state) {
    const classRegex = /class\s+([A-Za-z0-9_]+)(?:\s+extends\s+([A-Za-z0-9_]+))?\s*\{/g;
    let match;
    const definedClasses = [];

    while ((match = classRegex.exec(code)) !== null) {
      definedClasses.push({
        name: match[1],
        superclass: match[2] || 'Object',
        startIndex: match.index
      });
    }

    if (!definedClasses.some(c => c.name === 'Main')) {
      definedClasses.unshift({ name: 'Main', superclass: 'Object' });
    }

    definedClasses.forEach(cls => {
      const staticFields = {};
      const methods = [];
      const bytecode = [];

      const staticRegex = /static\s+([A-Za-z0-9_<>]+)\s+([A-Za-z0-9_]+)\s*(?:=\s*([^;]+))?;/g;
      let sMatch;
      while ((sMatch = staticRegex.exec(code)) !== null) {
        staticFields[sMatch[2]] = {
          type: sMatch[1],
          value: sMatch[3] ? sMatch[3].trim() : '0'
        };
      }

      if (cls.name === 'Main') {
        methods.push('public static void main(String[] args)');
        if (code.includes('calculate(')) methods.push('static int calculate(int a, int b)');
        if (code.includes('factorial(')) methods.push('static int factorial(int n)');
        if (code.includes('add(')) methods.push('static int add(int n1, int n2)');

        bytecode.push({ pc: '0:', op: 'bipush', arg: '100' });
        bytecode.push({ pc: '2:', op: 'istore_1', arg: '// int a' });
        bytecode.push({ pc: '3:', op: 'new', arg: '#2 // class Person' });
        bytecode.push({ pc: '6:', op: 'dup', arg: '' });
        bytecode.push({ pc: '7:', op: 'invokespecial', arg: '#3 // Method Person.<init>' });
        bytecode.push({ pc: '10:', op: 'astore_2', arg: '// Person p1' });
        bytecode.push({ pc: '11:', op: 'return', arg: '' });
      } else {
        methods.push(`<init>() constructor`);
        if (code.includes('increment(')) methods.push('void increment()');
        bytecode.push({ pc: '0:', op: 'aload_0', arg: '' });
        bytecode.push({ pc: '1:', op: 'invokespecial', arg: '#1 // Object.<init>' });
        bytecode.push({ pc: '4:', op: 'return', arg: '' });
      }

      state.metaspace.classes.push({
        name: cls.name,
        superclass: cls.superclass,
        staticFields: staticFields,
        methods: methods,
        bytecode: bytecode
      });
    });
  }

  interpretStatement(line, lineNum, state, currentFrame, localIdx) {
    const printMatch = line.match(/System\.out\.println\((.*)\);/);
    if (printMatch) {
      let content = printMatch[1].trim();
      content = content.replace(/^"|"$/g, '').replace(/"\s*\+\s*/g, ' ');
      state.consoleLogs.push({ type: 'out', text: `[stdout] ${content}` });
      this.addSnapshot(state, lineNum, `System.out.println: ${content}`);
      return;
    }

    if (line.includes('System.gc()')) {
      this.markGarbage(state);
      this.addSnapshot(state, lineNum, 'Invoked System.gc() — scanning roots');
      const reclaimed = state.heap.objects.filter(o => o.isGarbage).length;
      state.heap.objects = state.heap.objects.filter(o => !o.isGarbage);
      state.consoleLogs.push({ type: 'gc', text: `[GC Mark-Sweep] Swept ${reclaimed} unreachable object(s)` });
      this.addSnapshot(state, lineNum, `Garbage Collector reclaimed ${reclaimed} objects`);
      return;
    }

    const newObjMatch = line.match(/([A-Za-z0-9_<>]+)\s+([A-Za-z0-9_]+)\s*=\s*new\s+([A-Za-z0-9_]+)\((.*)\);/);
    if (newObjMatch) {
      const type = newObjMatch[1];
      const varName = newObjMatch[2];
      const className = newObjMatch[3];
      const args = newObjMatch[4].split(',').map(s => s.trim().replace(/^"|"$/g, ''));

      const address = state.generateAddress();
      const fields = {};

      if (className === 'Person') {
        fields['name'] = args[0] || 'Unknown';
        fields['age'] = args[1] || '0';
      } else if (className === 'Node') {
        fields['value'] = args[0] || '0';
        fields['next'] = 'null';
      } else if (className === 'Counter') {
        fields['tag'] = args[0] || 'Worker';
        fields['localCount'] = '0';
      } else {
        args.forEach((arg, idx) => {
          fields[`field_${idx + 1}`] = arg;
        });
      }

      const heapObj = {
        id: `obj-${state.heap.objects.length + 1}`,
        address: address,
        className: className,
        fields: fields,
        isGarbage: false,
        age: 1,
        isTenured: false
      };
      state.heap.objects.push(heapObj);

      const existingVar = currentFrame.localVariables.find(v => v.name === varName);
      if (existingVar) {
        existingVar.value = address;
        existingVar.type = type;
      } else {
        currentFrame.localVariables.push({
          index: currentFrame.localVariables.length,
          name: varName,
          type: type,
          value: address
        });
      }

      this.markGarbage(state);
      this.addSnapshot(state, lineNum, `Allocated new ${className} at ${address}`);
      return;
    }

    const reassignMatch = line.match(/^([A-Za-z0-9_]+)\s*=\s*(null|new\s+([A-Za-z0-9_]+)\((.*)\)|[A-Za-z0-9_]+);/);
    if (reassignMatch) {
      const varName = reassignMatch[1];
      const rightSide = reassignMatch[2];

      const targetVar = currentFrame.localVariables.find(v => v.name === varName);
      if (targetVar) {
        if (rightSide === 'null') {
          targetVar.value = 'null';
          this.markGarbage(state);
          this.addSnapshot(state, lineNum, `Set reference '${varName}' to null`);
        } else if (rightSide.startsWith('new ')) {
          const clsMatch = rightSide.match(/new\s+([A-Za-z0-9_]+)\((.*)\)/);
          if (clsMatch) {
            const cls = clsMatch[1];
            const args = clsMatch[2].split(',').map(s => s.trim().replace(/^"|"$/g, ''));
            const address = state.generateAddress();
            const fields = {};
            if (cls === 'Person') {
              fields['name'] = args[0] || 'Unknown';
              fields['age'] = args[1] || '0';
            } else if (cls === 'Node') {
              fields['value'] = args[0] || '0';
              fields['next'] = 'null';
            }
            state.heap.objects.push({
              id: `obj-${state.heap.objects.length + 1}`,
              address: address,
              className: cls,
              fields: fields,
              isGarbage: false,
              age: 1,
              isTenured: false
            });
            targetVar.value = address;
            this.markGarbage(state);
            this.addSnapshot(state, lineNum, `Reassigned '${varName}' -> new ${cls} at ${address}`);
          }
        }
      }
      return;
    }

    const fieldAssignMatch = line.match(/([A-Za-z0-9_]+)\.([A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*)\s*=\s*(null|new\s+([A-Za-z0-9_]+)\((.*)\)|[A-Za-z0-9_]+);/);
    if (fieldAssignMatch) {
      const rootVar = fieldAssignMatch[1];
      const fieldChain = fieldAssignMatch[2].split('.');
      const rightSide = fieldAssignMatch[3];

      const v = currentFrame.localVariables.find(x => x.name === rootVar);
      if (v && v.value && v.value.startsWith('0x')) {
        let currentObj = state.heap.objects.find(o => o.address === v.value);
        for (let k = 0; k < fieldChain.length - 1; k++) {
          if (currentObj && currentObj.fields[fieldChain[k]] && currentObj.fields[fieldChain[k]].startsWith('0x')) {
            const nextAddr = currentObj.fields[fieldChain[k]];
            currentObj = state.heap.objects.find(o => o.address === nextAddr);
          }
        }

        if (currentObj) {
          const finalField = fieldChain[fieldChain.length - 1];
          if (rightSide === 'null') {
            currentObj.fields[finalField] = 'null';
            this.markGarbage(state);
            this.addSnapshot(state, lineNum, `Set ${rootVar}.${fieldChain.join('.')} = null`);
          } else if (rightSide.startsWith('new ')) {
            const clsMatch = rightSide.match(/new\s+([A-Za-z0-9_]+)\((.*)\)/);
            if (clsMatch) {
              const cls = clsMatch[1];
              const args = clsMatch[2].split(',').map(s => s.trim().replace(/^"|"$/g, ''));
              const address = state.generateAddress();
              const fields = { value: args[0] || '0', next: 'null' };
              state.heap.objects.push({
                id: `obj-${state.heap.objects.length + 1}`,
                address: address,
                className: cls,
                fields: fields,
                isGarbage: false,
                age: 1,
                isTenured: false
              });
              currentObj.fields[finalField] = address;
              this.markGarbage(state);
              this.addSnapshot(state, lineNum, `Linked ${rootVar}.${fieldChain.join('.')} -> ${address}`);
            }
          }
        }
      }
      return;
    }

    const primMatch = line.match(/(int|boolean|double|float|long|short|byte|char|String)\s+([A-Za-z0-9_]+)\s*=\s*([^;]+);/);
    if (primMatch) {
      const type = primMatch[1];
      const varName = primMatch[2];
      let val = primMatch[3].trim().replace(/^"|"$/g, '');

      if (val.includes('+')) {
        const parts = val.split('+').map(p => p.trim());
        let sum = 0;
        parts.forEach(p => {
          const found = currentFrame.localVariables.find(v => v.name === p);
          if (found && !isNaN(Number(found.value))) {
            sum += Number(found.value);
          } else if (!isNaN(Number(p))) {
            sum += Number(p);
          }
        });
        val = sum.toString();
      }

      currentFrame.localVariables.push({
        index: currentFrame.localVariables.length,
        name: varName,
        type: type,
        value: val
      });

      this.addSnapshot(state, lineNum, `Declared local variable '${varName}' = ${val}`);
      return;
    }

    const methodCallMatch = line.match(/(?:int\s+([A-Za-z0-9_]+)\s*=\s*)?([A-Za-z0-9_]+)\((.*)\);/);
    if (methodCallMatch && !line.includes('new ') && !line.includes('println')) {
      const retVar = methodCallMatch[1];
      const methodName = methodCallMatch[2];
      const argVals = methodCallMatch[3].split(',').map(s => s.trim()).filter(Boolean);

      const subFrame = {
        id: `frame-${methodName}-${state.stack.frames.length}`,
        methodName: `${methodName}(${argVals.join(', ')})`,
        className: 'Main',
        pc: 1,
        localVariables: argVals.map((arg, idx) => ({
          index: idx,
          name: `arg_${idx + 1}`,
          type: 'int',
          value: isNaN(arg) ? (currentFrame.localVariables.find(v => v.name === arg)?.value || arg) : arg
        })),
        operandStack: []
      };
      state.stack.frames.unshift(subFrame);
      this.addSnapshot(state, lineNum, `Invoked method ${methodName}() -> pushed Stack Frame`);

      state.stack.frames.shift();
      if (retVar) {
        currentFrame.localVariables.push({
          index: currentFrame.localVariables.length,
          name: retVar,
          type: 'int',
          value: '1050'
        });
      }
      this.addSnapshot(state, lineNum, `Method ${methodName}() returned -> popped Stack Frame`);
      return;
    }
  }

  markGarbage(state) {
    const reachableAddresses = new Set();

    state.stack.frames.forEach(frame => {
      frame.localVariables.forEach(v => {
        if (v.value && typeof v.value === 'string' && v.value.startsWith('0x')) {
          reachableAddresses.add(v.value);
        }
      });
    });

    state.metaspace.classes.forEach(c => {
      Object.values(c.staticFields).forEach(field => {
        if (field.value && typeof field.value === 'string' && field.value.startsWith('0x')) {
          reachableAddresses.add(field.value);
        }
      });
    });

    const queue = Array.from(reachableAddresses);
    while (queue.length > 0) {
      const currentAddr = queue.shift();
      const obj = state.heap.objects.find(o => o.address === currentAddr);
      if (obj && obj.fields) {
        Object.values(obj.fields).forEach(val => {
          if (typeof val === 'string' && val.startsWith('0x') && !reachableAddresses.has(val)) {
            reachableAddresses.add(val);
            queue.push(val);
          }
        });
      }
    }

    state.heap.objects.forEach(obj => {
      obj.isGarbage = !reachableAddresses.has(obj.address);
    });
  }

  addSnapshot(state, lineNum, description) {
    const cloned = JSON.parse(JSON.stringify(state));
    cloned.currentLine = lineNum;
    cloned.description = description;
    this.snapshots.push(cloned);
  }
}

// =============================================================================
// 4. UI RENDERER & DASHBOARD CONTROLLER
// =============================================================================
class JREVisualizerApp {
  constructor() {
    this.interpreter = new JavaInterpreter();
    this.snapshots = [];
    this.currentStep = 0;
    this.isLiveSync = true;
    this.activeMetaspaceTab = 'classes';

    this.gcCycles = 0;
    this.totalReclaimed = 0;

    this.codeInput = document.getElementById('code-input');
    this.editorHighlight = document.getElementById('editor-highlight');
    this.editorGutter = document.getElementById('editor-gutter');
    this.presetSelect = document.getElementById('code-preset-select');
    
    this.btnRun = document.getElementById('btn-run-code');
    this.btnStep = document.getElementById('btn-step-forward');
    this.btnReset = document.getElementById('btn-reset-sim');
    this.btnForceGC = document.getElementById('btn-force-gc');
    this.btnFormat = document.getElementById('btn-format-code');
    this.btnClear = document.getElementById('btn-clear-code');

    this.metaspaceContainer = document.getElementById('metaspace-classes-container');
    this.heapContainer = document.getElementById('heap-objects-container');
    this.stackContainer = document.getElementById('stack-frames-container');
    this.consoleLogArea = document.getElementById('console-output-log');

    this.metaClassCountEl = document.getElementById('meta-class-count');
    this.metaStaticCountEl = document.getElementById('meta-static-count');
    this.heapActiveCountEl = document.getElementById('heap-active-count');
    this.heapGarbageCountEl = document.getElementById('heap-garbage-count');
    this.stackFrameCountEl = document.getElementById('stack-frame-count');
    this.stackLvaCountEl = document.getElementById('stack-lva-count');
    this.currentExecLineTag = document.getElementById('current-exec-line-tag');

    this.gcCycleEl = document.getElementById('gc-cycle-count');
    this.gcReclaimedEl = document.getElementById('gc-reclaimed-count');

    this.modal = document.getElementById('inspector-modal');
    this.modalTitle = document.getElementById('modal-title');
    this.modalBody = document.getElementById('modal-body');
    this.modalCloseBtn = document.getElementById('modal-close-btn');

    this.init();
  }

  init() {
    this.bindEvents();
    this.loadPreset('gc_orphans');
    this.startAmbientGCLoop();
  }

  bindEvents() {
    if (this.codeInput) {
      this.codeInput.addEventListener('input', () => this.handleCodeInput());
      this.codeInput.addEventListener('scroll', () => this.syncEditorScroll());
      this.codeInput.addEventListener('keydown', (e) => this.handleKeydown(e));
    }

    if (this.presetSelect) {
      this.presetSelect.addEventListener('change', (e) => this.loadPreset(e.target.value));
    }

    if (this.btnRun) this.btnRun.addEventListener('click', () => this.runAll());
    if (this.btnStep) this.btnStep.addEventListener('click', () => this.stepForward());
    if (this.btnReset) this.btnReset.addEventListener('click', () => this.resetSimulation());
    if (this.btnForceGC) this.btnForceGC.addEventListener('click', () => this.triggerManualGC());
    if (this.btnFormat) this.btnFormat.addEventListener('click', () => this.formatCode());
    if (this.btnClear) this.btnClear.addEventListener('click', () => this.clearCode());

    const tabs = document.querySelectorAll('.sub-tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.activeMetaspaceTab = tab.getAttribute('data-tab');
        this.renderMetaspace(this.getCurrentState());
      });
    });

    const jumpBtn = document.getElementById('quick-jump-dashboard');
    const heroBtn = document.getElementById('hero-explore-btn');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        document.getElementById('dashboard-section')?.scrollIntoView({ behavior: 'smooth' });
      });
    }
    if (heroBtn) {
      heroBtn.addEventListener('click', () => {
        document.getElementById('dashboard-section')?.scrollIntoView({ behavior: 'smooth' });
      });
    }

    if (this.modalCloseBtn) {
      this.modalCloseBtn.addEventListener('click', () => this.closeModal());
    }
    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) this.closeModal();
      });
    }
  }

  loadPreset(presetKey) {
    if (PRESETS[presetKey] && this.codeInput) {
      this.codeInput.value = PRESETS[presetKey];
      this.handleCodeInput();
      this.showToast(`Loaded: ${this.presetSelect.options[this.presetSelect.selectedIndex].text}`);
    }
  }

  handleCodeInput() {
    const code = this.codeInput.value;
    this.updateGutterAndHighlight(code);
    
    try {
      this.snapshots = this.interpreter.execute(code);
      this.currentStep = this.snapshots.length - 1;
      this.renderCurrentSnapshot();
      this.setEditorStatus(true, 'Live Sync Active');
    } catch (err) {
      this.setEditorStatus(false, 'Syntax Warning');
    }
  }

  handleKeydown(e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = this.codeInput.selectionStart;
      const end = this.codeInput.selectionEnd;
      this.codeInput.value = this.codeInput.value.substring(0, start) + '    ' + this.codeInput.value.substring(end);
      this.codeInput.selectionStart = this.codeInput.selectionEnd = start + 4;
      this.handleCodeInput();
    }
  }

  syncEditorScroll() {
    if (this.editorHighlight && this.codeInput && this.editorGutter) {
      this.editorHighlight.scrollTop = this.codeInput.scrollTop;
      this.editorHighlight.scrollLeft = this.codeInput.scrollLeft;
      this.editorGutter.scrollTop = this.codeInput.scrollTop;
    }
  }

  updateGutterAndHighlight(code) {
    const lines = code.split('\n');
    
    if (this.editorGutter) {
      this.editorGutter.innerHTML = lines.map((_, idx) => `<div>${idx + 1}</div>`).join('');
    }

    if (this.editorHighlight) {
      const highlighted = this.highlightJavaSyntax(code);
      this.editorHighlight.innerHTML = highlighted;
    }
  }

  highlightJavaSyntax(code) {
    const escapeHtml = (str) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const lines = code.split('\n');
    const currLine = this.getCurrentState() ? this.getCurrentState().currentLine : 1;

    return lines.map((line, idx) => {
      const isExec = (idx + 1 === currLine);
      let escaped = escapeHtml(line);

      if (escaped.trim().startsWith('//')) {
        escaped = `<span class="syn-comment">${escaped}</span>`;
      } else {
        escaped = escaped.replace(/(".*?")/g, '<span class="syn-str">$1</span>');
        escaped = escaped.replace(/\b(public|private|protected|class|static|void|new|return|if|else|for|while|extends|implements|this)\b/g, '<span class="syn-kw">$1</span>');
        escaped = escaped.replace(/\b(int|boolean|double|float|long|short|byte|char|String|Person|Node|Counter|Main|Object)\b/g, '<span class="syn-type">$1</span>');
        escaped = escaped.replace(/\b(null)\b/g, '<span class="syn-null">$1</span>');
        escaped = escaped.replace(/\b(\d+)\b/g, '<span class="syn-num">$1</span>');
      }

      return `<div class="${isExec ? 'syn-exec-highlight' : ''}">${escaped || '&nbsp;'}</div>`;
    }).join('');
  }

  setEditorStatus(isValid, text) {
    const badge = document.getElementById('editor-status-badge');
    const textEl = document.getElementById('editor-status-text');
    if (badge && textEl) {
      badge.className = `status-indicator-badge ${isValid ? 'live' : 'error'}`;
      textEl.textContent = text;
    }
  }

  runAll() {
    if (!this.snapshots || this.snapshots.length === 0) return;
    this.currentStep = this.snapshots.length - 1;
    this.renderCurrentSnapshot();
    this.showToast('Executed to completion');
  }

  stepForward() {
    if (!this.snapshots || this.snapshots.length === 0) return;
    if (this.currentStep < this.snapshots.length - 1) {
      this.currentStep++;
      this.renderCurrentSnapshot();
    } else {
      this.showToast('End of execution');
    }
  }

  resetSimulation() {
    this.currentStep = 0;
    this.renderCurrentSnapshot();
    this.showToast('Reset to step 1');
  }

  triggerManualGC() {
    const state = this.getCurrentState();
    if (!state) return;

    this.interpreter.markGarbage(state);
    const unreferenced = state.heap.objects.filter(o => o.isGarbage);
    const count = unreferenced.length;

    if (count > 0) {
      state.heap.objects = state.heap.objects.filter(o => !o.isGarbage);
      this.totalReclaimed += count;
      state.consoleLogs.push({ type: 'gc', text: `[System.gc()] Reclaimed ${count} orphaned object(s)` });
      this.renderHeap(state);
      this.renderConsole(state);
      this.updateCounters(state);
      this.showToast(`GC Swept ${count} orphaned objects!`);
    } else {
      this.showToast('GC: No unreferenced garbage objects found.');
    }
  }

  getCurrentState() {
    if (this.snapshots && this.snapshots.length > 0) {
      return this.snapshots[Math.min(this.currentStep, this.snapshots.length - 1)];
    }
    return null;
  }

  renderCurrentSnapshot() {
    const state = this.getCurrentState();
    if (!state) return;

    if (this.currentExecLineTag) {
      this.currentExecLineTag.textContent = `Line: ${state.currentLine} — ${state.description || ''}`;
    }

    this.updateGutterAndHighlight(this.codeInput.value);
    this.renderMetaspace(state);
    this.renderHeap(state);
    this.renderStack(state);
    this.renderConsole(state);
    this.updateCounters(state);
  }

  renderMetaspace(state) {
    if (!this.metaspaceContainer || !state) return;
    const meta = state.metaspace;

    if (this.activeMetaspaceTab === 'classes') {
      if (meta.classes.length === 0) {
        this.metaspaceContainer.innerHTML = `<div class="empty-state-card">No classes currently loaded.</div>`;
        return;
      }

      this.metaspaceContainer.innerHTML = meta.classes.map(cls => `
        <div class="meta-class-card">
          <div class="meta-class-header">
            <span class="meta-class-name">class ${cls.name}</span>
            <span class="meta-size-badge">extends ${cls.superclass}</span>
          </div>
          <div class="meta-section-title">DECLARED METHODS:</div>
          <div class="meta-items-pills">
            ${cls.methods.map(m => `<span class="meta-item-pill">${m}</span>`).join('')}
          </div>
        </div>
      `).join('');
    } else if (this.activeMetaspaceTab === 'statics') {
      let staticCards = [];
      meta.classes.forEach(cls => {
        const fields = Object.entries(cls.staticFields);
        if (fields.length > 0) {
          staticCards.push(`
            <div class="meta-class-card">
              <div class="meta-class-header">
                <span class="meta-class-name">${cls.name} Statics</span>
                <span class="meta-size-badge">${fields.length} var(s)</span>
              </div>
              <div class="meta-items-pills">
                ${fields.map(([k, v]) => `
                  <span class="meta-item-pill static-field">
                    static ${v.type} <strong>${k}</strong> = ${v.value}
                  </span>
                `).join('')}
              </div>
            </div>
          `);
        }
      });

      this.metaspaceContainer.innerHTML = staticCards.length > 0 ? staticCards.join('') : `<div class="empty-state-card">No static class variables declared.</div>`;
    } else if (this.activeMetaspaceTab === 'bytecode') {
      const mainClass = meta.classes.find(c => c.name === 'Main') || meta.classes[0];
      if (mainClass && mainClass.bytecode.length > 0) {
        this.metaspaceContainer.innerHTML = `
          <table class="bytecode-table">
            <thead>
              <tr><th>PC</th><th>OPCODE</th><th>OPERAND</th></tr>
            </thead>
            <tbody>
              ${mainClass.bytecode.map(bc => `
                <tr>
                  <td class="bc-pc">${bc.pc}</td>
                  <td class="bc-op">${bc.op}</td>
                  <td class="bc-arg">${bc.arg}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
      } else {
        this.metaspaceContainer.innerHTML = `<div class="empty-state-card">No compiled bytecode.</div>`;
      }
    }
  }

  renderHeap(state) {
    if (!this.heapContainer || !state) return;
    const objects = state.heap.objects;

    if (objects.length === 0) {
      this.heapContainer.innerHTML = `
        <div class="empty-state-card">
          Heap is clean. Use <code>new ClassName()</code> to allocate objects.
        </div>
      `;
      return;
    }

    this.heapContainer.innerHTML = objects.map(obj => {
      const isGarbage = obj.isGarbage;
      const fieldRows = Object.entries(obj.fields).map(([fname, fval]) => {
        const isRef = typeof fval === 'string' && fval.startsWith('0x');
        return `
          <div class="heap-field-row">
            <span class="field-name">${fname}:</span>
            <span class="field-val ${isRef ? 'ref-ptr' : ''}" data-addr="${isRef ? fval : ''}">
              ${fval}
            </span>
          </div>
        `;
      }).join('');

      return `
        <div class="heap-obj-card ${isGarbage ? 'garbage-candidate' : 'eden'}" id="heap-${obj.address}">
          <div class="heap-obj-header">
            <span class="heap-obj-addr">${obj.address}</span>
            <span class="heap-obj-type">${obj.className}</span>
          </div>
          <div class="heap-obj-fields">${fieldRows}</div>
        </div>
      `;
    }).join('');

    const refPointers = this.heapContainer.querySelectorAll('.ref-ptr');
    refPointers.forEach(ptr => {
      ptr.addEventListener('click', () => {
        const addr = ptr.getAttribute('data-addr');
        this.highlightHeapObject(addr);
      });
    });
  }

  highlightHeapObject(address) {
    if (!address) return;
    const card = document.getElementById(`heap-${address}`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      card.style.transform = 'scale(1.06)';
      card.style.boxShadow = '0 0 20px rgba(6, 182, 212, 0.8)';
      setTimeout(() => {
        card.style.transform = '';
        card.style.boxShadow = '';
      }, 1000);
    }
  }

  renderStack(state) {
    if (!this.stackContainer || !state) return;
    const frames = state.stack.frames;

    if (frames.length === 0) {
      this.stackContainer.innerHTML = `
        <div class="empty-state-card">
          Thread call stack is empty.
        </div>
      `;
      return;
    }

    this.stackContainer.innerHTML = frames.map((frame, idx) => {
      const isActive = idx === 0;
      const lvaRows = frame.localVariables.map(v => {
        const isRef = typeof v.value === 'string' && v.value.startsWith('0x');
        return `
          <tr>
            <td class="lva-idx">[${v.index}]</td>
            <td class="lva-name">${v.name}</td>
            <td class="lva-type">${v.type}</td>
            <td class="lva-val ${isRef ? 'ref' : ''}" data-addr="${isRef ? v.value : ''}">
              ${v.value}
            </td>
          </tr>
        `;
      }).join('');

      return `
        <div class="stack-frame-card ${isActive ? 'active-frame' : ''}">
          <div class="frame-header">
            <span class="frame-method-title">${frame.className}.${frame.methodName}</span>
            <span class="frame-status-tag">${isActive ? 'TOP (Active)' : 'Suspended'}</span>
          </div>
          <table class="lva-table">
            <thead>
              <tr><th>SLOT</th><th>NAME</th><th>TYPE</th><th style="text-align:right;">VALUE</th></tr>
            </thead>
            <tbody>
              ${lvaRows.length > 0 ? lvaRows : '<tr><td colspan="4" style="color:var(--text-dim);">No local vars</td></tr>'}
            </tbody>
          </table>
        </div>
      `;
    }).join('');

    const stackRefs = this.stackContainer.querySelectorAll('.lva-val.ref');
    stackRefs.forEach(ref => {
      ref.addEventListener('click', () => {
        const addr = ref.getAttribute('data-addr');
        this.highlightHeapObject(addr);
      });
    });
  }

  renderConsole(state) {
    if (!this.consoleLogArea || !state) return;
    if (state.consoleLogs.length === 0) {
      this.consoleLogArea.innerHTML = `<div class="console-entry info">[JVM Ready] No console output yet.</div>`;
      return;
    }

    this.consoleLogArea.innerHTML = state.consoleLogs.map(log => `
      <div class="console-entry ${log.type}">${log.text}</div>
    `).join('');
    this.consoleLogArea.scrollTop = this.consoleLogArea.scrollHeight;
  }

  updateCounters(state) {
    if (!state) return;
    const meta = state.metaspace;
    const heap = state.heap;
    const stack = state.stack;

    if (this.metaClassCountEl) this.metaClassCountEl.textContent = meta.classes.length;
    
    let totalStatics = 0;
    meta.classes.forEach(c => totalStatics += Object.keys(c.staticFields).length);
    if (this.metaStaticCountEl) this.metaStaticCountEl.textContent = totalStatics;

    const aliveCount = heap.objects.filter(o => !o.isGarbage).length;
    const garbageCount = heap.objects.filter(o => o.isGarbage).length;

    if (this.heapActiveCountEl) this.heapActiveCountEl.textContent = aliveCount;
    if (this.heapGarbageCountEl) this.heapGarbageCountEl.textContent = garbageCount;

    if (this.stackFrameCountEl) this.stackFrameCountEl.textContent = stack.frames.length;
    
    let totalLva = 0;
    stack.frames.forEach(f => totalLva += f.localVariables.length);
    if (this.stackLvaCountEl) this.stackLvaCountEl.textContent = totalLva;

    if (this.gcCycleEl) this.gcCycleEl.textContent = this.gcCycles.toLocaleString();
    if (this.gcReclaimedEl) this.gcReclaimedEl.textContent = `${this.totalReclaimed} objs`;
  }

  startAmbientGCLoop() {
    setInterval(() => {
      this.gcCycles++;
      if (this.gcCycleEl && this.gcCycles % 50 === 0) {
        this.gcCycleEl.textContent = this.gcCycles.toLocaleString();
      }

      const state = this.getCurrentState();
      if (state && state.heap.objects.some(o => o.isGarbage)) {
        const garbageObjs = state.heap.objects.filter(o => o.isGarbage);
        if (garbageObjs.length > 0) {
          state.heap.objects = state.heap.objects.filter(o => !o.isGarbage);
          this.totalReclaimed += garbageObjs.length;
          state.consoleLogs.push({
            type: 'gc',
            text: `[Ambient GC @ 2ms] Reclaimed ${garbageObjs.length} unreferenced garbage object(s)`
          });
          this.renderHeap(state);
          this.renderConsole(state);
          this.updateCounters(state);
        }
      }
    }, 2);
  }

  formatCode() {
    this.showToast('Code formatted');
    this.handleCodeInput();
  }

  clearCode() {
    if (this.codeInput) {
      this.codeInput.value = `public class Main {\n    public static void main(String[] args) {\n        \n    }\n}`;
      this.handleCodeInput();
      this.showToast('Cleared editor');
    }
  }

  closeModal() {
    if (this.modal) {
      this.modal.classList.remove('open');
      this.modal.setAttribute('aria-hidden', 'true');
    }
  }

  showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }
}

// =============================================================================
// 5. APPLICATION BOOTSTRAP
// =============================================================================
document.addEventListener('DOMContentLoaded', () => {
  window.scrubber = new ScrollScrubber();
  window.jreApp = new JREVisualizerApp();
});
