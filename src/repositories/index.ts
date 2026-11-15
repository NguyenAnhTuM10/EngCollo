import AsyncStorage from '@react-native-async-storage/async-storage';

import { createLocalProgressRepository } from './progress.repository';

/** The ONE place that picks real implementations (like `server/src/main.ts`). */
export const progressRepository = createLocalProgressRepository(AsyncStorage);
