# Benchmark Error Analysis

Date: 2026-12-30T13:16:15.063Z
Dataset: kh_data_10000
Strategy: viterbi
Viterbi boundary penalty: default (0)
Sentences: 87875
Exact sentence match: 4.85%
Mismatched sentences: 83613

## Category Summary

| Category                 | Sentences | Share of mismatches | Next step                                                                                                              |
| ------------------------ | --------: | ------------------: | ---------------------------------------------------------------------------------------------------------------------- |
| Khmer under-split        |     77613 |              92.82% | Improve dictionary coverage and add Viterbi features for short-fragment penalties.                                     |
| Khmer over-merge         |     48542 |              58.06% | Add feature costs or dictionary metadata that can discourage specific high-risk compounds.                             |
| Unknown Khmer span       |     17710 |              21.18% | Mine frequent unknown spans from the benchmark and review them for dictionary inclusion.                               |
| Latin run handling       |     14720 |              17.60% | Audit whether missing Latin spaces should stay out of scope or be handled by a separate text-reconstruction heuristic. |
| Normalization drift      |      5324 |               6.37% | Normalize gold tokens before boundary extraction, then report raw-text drift separately.                               |
| Numeric format handling  |      2576 |               3.08% | Decide whether trailing list-marker punctuation such as "១០." should be grouped separately from decimal formatting.    |
| Punctuation run handling |       813 |               0.97% | Decide whether punctuation runs should be single tokens and encode that policy consistently.                           |
| Other                    |       236 |               0.28% | Inspect examples and add a more specific classifier before tuning behavior.                                            |

A sentence can appear in multiple categories, so category counts are not expected to sum to total mismatches.

## Examples

### Khmer under-split

A gold Khmer token is split into multiple predicted tokens, often around names, rare words, or low-frequency compounds.

```
GOLD: ប្រធាន | មន្ទីរ | សុខាភិបាល | រាជធានី | ភ្នំពេញ | បាន | ថ្លែង | អំពាវនាវ | ដល់ | ប្រជាពលរដ្ឋ | ទូទាំង | ប្រទេស | ថា | បើ | មាន | ករណី | ក្ដៅ | ខ្លួន | ខ្លាំង | ដាក់ | ថ្នាំ | មិន | ចុះ | កំដៅ | សូម | ប្រញាប់ | មកកាន់ | មន្ទីរពេទ្យ | រដ្ឋ | និង | មណ្ឌល | សុខភាព | ជាបន្ទាន់ | ដើម្បី | ចៀស | ផុត | ពី | គ្រោះថ្នាក់ | ដល់ | ជីវិត | ដោយ | ជំងឺ | គ្រុន | ឈាម | ។
PRED: ប្រធាន | មន្ទីរ | សុខាភិបាល | រាជធានី | ភ្នំពេញ | បាន | ថ្លែង | អំពាវនាវ | ដល់ | ប្រជាពលរដ្ឋ | ទូទាំង | ប្រទេស | ថា | បើ | មាន | ករណី | ក្ដៅ | ខ្លួន | ខ្លាំង | ដាក់ | ថ្នាំ | មិន | ចុះ | កំដៅ | សូម | ប្រញាប់ | មក | កាន់ | មន្ទីរពេទ្យ | រដ្ឋ | និង | មណ្ឌល | សុខភាព | ជា | បន្ទាន់ | ដើម្បី | ចៀស | ផុត | ពី | គ្រោះថ្នាក់ | ដល់ | ជីវិត | ដោយ | ជំងឺ | គ្រុន | ឈាម | ។
```

```
GOLD: លោក | វេជ្ជបណ្ឌិត | ងី | មាន | ហេង | ក៏ | បាន | បញ្ជាក់ | ថា | « | សូម | ចូលរួម | ប្រុងប្រយ័ត្ន | ទាំងអស់ | ក្នុង | វដ្ដ | នៃ | ការផ្ទុះ | ជំងឺ | គ្រុន | ឈាម | នេះ | ជាពិសេស | ក្នុង | រដូវ | វស្សា | អាណាព្យាបាល | របស់ | កុមារ | បើ | កូន | ក្ដៅ | ខ្លួន | ខ្លាំង | រហូតដល់ទៅ | ៤០ | អង្សា | ហើយ | លើស | ពី | ២ | ថ្ងៃ | សូម | ប្រញាប់ | នាំ | កូន | របស់ | ខ្លួន | មកកាន់ | មន្ទីរពេទ្យ | ជាបន្ទាន់ | ជាពិសេស | ទៅ | មន្ទីរពេទ្យ | រដ្ឋ | និង | មណ្ឌល | សុខភាព | ដែល | គ្រូពេទ្យ | យើង | បាន | ត្រៀម | រួច | ជាស្រេច | ក្នុង | ការសង្គ្រោះ | » | ។
PRED: លោក | វេជ្ជបណ្ឌិត | ងី | មាន | ហេង | ក៏ | បាន | បញ្ជាក់ | ថា | « | សូម | ចូលរួម | ប្រុងប្រយ័ត្ន | ទាំងអស់ | ក្នុង | វដ្ដ | នៃ | ការ | ផ្ទុះ | ជំងឺ | គ្រុន | ឈាម | នេះ | ជាពិសេស | ក្នុង | រដូវ | វស្សា | អាណាព្យាបាល | របស់ | កុមារ | បើ | កូន | ក្ដៅ | ខ្លួន | ខ្លាំង | រហូតដល់ | ទៅ | ៤០ | អង្សា | ហើយ | លើស | ពី | ២ | ថ្ងៃ | សូម | ប្រញាប់ | នាំ | កូន | របស់ | ខ្លួន | មក | កាន់ | មន្ទីរពេទ្យ | ជា | បន្ទាន់ | ជាពិសេស | ទៅ | មន្ទីរពេទ្យ | រដ្ឋ | និង | មណ្ឌល | សុខភាព | ដែល | គ្រូពេទ្យ | យើង | បាន | ត្រៀម | រួច | ជា | ស្រេច | ក្នុង | ការ | សង្គ្រោះ | » | ។
```

```
GOLD: ជាង | នេះ | ទៅ | ទៀត | ប្រធាន | មន្ទីរ | រាជធានី | ភ្នំពេញ | ថ្លែង | បញ្ជាក់ | ថា | « | តែ | ហាម | ដាច់ខាត | ពេល | កូន | ក្ដៅ | ខ្លួន | លើស | ពី | ២ | ថ្ងៃ | ទៅ | ទិញ | ថ្នាំ | នៅ | តាម | ឱសថស្ថាន | ឬ | ទៅ | គ្លីនិក | ឯកជន | ណា | ដែល | គ្មាន | ជំនាញ | ព្យាបាល | ជំងឺ | គ្រុន | ឈាម | ឱ្យ | សោះ | លើស | ពី | នោះ | ក៏ | សូម | អំពាវនាវ | ដល់ | អ្នកលក់ | ឱសថ | នៅ | តាម | ឱសថស្ថាន | ទាំងអស់ | សូម | កុំ | លក់ | ថ្នាំ | ឱ្យ | គាត់ | និង | ជួយ | ប្រាប់ | អ្នកទិញ | ថ្នាំ | ឱ្យ | ទៅ | ទទួល | ការពិគ្រោះ | ជំងឺ | ជាមួយ | គ្រូពេទ្យ | នៅ | មន្ទីរពេទ្យ | រដ្ឋ | និង | មណ្ឌល | សុខភាព | ដើម្បី | ចូលរួមចំណែក | ការពារ | អាយុជីវិត | របស់ | ពលរដ្ឋ | យើង | » | ។
PRED: ជាង | នេះ | ទៅ | ទៀត | ប្រធាន | មន្ទីរ | រាជធានី | ភ្នំពេញ | ថ្លែង | បញ្ជាក់ | ថា | « | តែ | ហាម | ដាច់ខាត | ពេល | កូន | ក្ដៅ | ខ្លួន | លើស | ពី | ២ | ថ្ងៃ | ទៅ | ទិញ | ថ្នាំ | នៅ | តាម | ឱសថ | ស្ថាន | ឬ | ទៅ | គ្លីនិក | ឯកជន | ណា | ដែល | គ្មាន | ជំនាញ | ព្យាបាល | ជំងឺ | គ្រុន | ឈាម | ឱ្យ | សោះ | លើស | ពី | នោះ | ក៏ | សូម | អំពាវនាវ | ដល់ | អ្នក | លក់ | ឱសថ | នៅ | តាម | ឱសថ | ស្ថាន | ទាំងអស់ | សូម | កុំ | លក់ | ថ្នាំ | ឱ្យ | គាត់ | និង | ជួយ | ប្រាប់ | អ្នក | ទិញ | ថ្នាំ | ឱ្យ | ទៅ | ទទួល | ការ | ពិគ្រោះ | ជំងឺ | ជាមួយ | គ្រូពេទ្យ | នៅ | មន្ទីរពេទ្យ | រដ្ឋ | និង | មណ្ឌល | សុខភាព | ដើម្បី | ចូលរួម | ចំណែក | ការពារ | អាយុ | ជីវិត | របស់ | ពលរដ្ឋ | យើង | » | ។
```

```
GOLD: ធម្មជាតិ | កំពុង | ស្ងប់ស្ងាត់ | បង្អួត | សម្រស់ | ហេតុ | អ្វី | មនុស្ស | ទៅដល់ | តែង | នាំ | សំរាម | ទៅ | តាម | ?
PRED: ធម្មជាតិ | កំពុង | ស្ងប់ស្ងាត់ | បង្អួត | សម្រស់ | ហេតុអ្វី | មនុស្ស | ទៅ | ដល់ | តែង | នាំ | សំរាម | ទៅ | តាម | ?
```

```
GOLD: នៅ | ប្រទេស | កម្ពុជា | ក៏ | មិន | ខុសគ្នា | ហើយ | ការចោល | ដោយ | មិន | បាន | គិត | គឺជា | កង្វល់ | ដែល | ពិបាក | ដោះស្រាយ | ។
PRED: នៅ | ប្រទេសកម្ពុជា | ក៏ | មិន | ខុសគ្នា | ហើយ | ការ | ចោល | ដោយ | មិន | បាន | គិត | គឺជា | កង្វល់ | ដែល | ពិបាក | ដោះស្រាយ | ។
```

### Khmer over-merge

A predicted Khmer token spans multiple gold tokens, usually from long dictionary entries or high-frequency compounds.

```
GOLD: ធម្មជាតិ | កំពុង | ស្ងប់ស្ងាត់ | បង្អួត | សម្រស់ | ហេតុ | អ្វី | មនុស្ស | ទៅដល់ | តែង | នាំ | សំរាម | ទៅ | តាម | ?
PRED: ធម្មជាតិ | កំពុង | ស្ងប់ស្ងាត់ | បង្អួត | សម្រស់ | ហេតុអ្វី | មនុស្ស | ទៅ | ដល់ | តែង | នាំ | សំរាម | ទៅ | តាម | ?
```

```
GOLD: សំរាម | គឺជា | បញ្ហា | ដ៏ | ធំ | មួយ | សម្រាប់ | ពិភពលោក | នា | ពេល | បច្ចុប្បន្ន | ហើយ | វា | បាន | បំផ្លាញ | បរិស្ថាន | យ៉ាង | ធ្ងន់ធ្ងរ | ។
PRED: សំរាម | គឺជា | បញ្ហា | ដ៏ | ធំ | មួយ | សម្រាប់ | ពិភពលោក | នាពេល | បច្ចុប្បន្ន | ហើយ | វា | បាន | បំផ្លាញ | បរិស្ថាន | យ៉ាង | ធ្ងន់ធ្ងរ | ។
```

```
GOLD: នៅ | ប្រទេស | កម្ពុជា | ក៏ | មិន | ខុសគ្នា | ហើយ | ការចោល | ដោយ | មិន | បាន | គិត | គឺជា | កង្វល់ | ដែល | ពិបាក | ដោះស្រាយ | ។
PRED: នៅ | ប្រទេសកម្ពុជា | ក៏ | មិន | ខុសគ្នា | ហើយ | ការ | ចោល | ដោយ | មិន | បាន | គិត | គឺជា | កង្វល់ | ដែល | ពិបាក | ដោះស្រាយ | ។
```

```
GOLD: ក្នុង | ចំណោម | រូប | ជាច្រើន | សន្លឹក | នោះ | គេ | ប្រទះឃើញ | រូប | តែ | មួយ | សន្លឹក | គត់ | ដែល | ធ្វើឲ្យ | មហាជន | ជាច្រើន | មាន | ការចាប់អារម្មណ៍ | ជាខ្លាំង | រហូតមកដល់ | ថ្ងៃទី | ១០ | ខែកក្កដា | ឆ្នាំ | ២០១៩ | នេះ | រូប | នេះ | ត្រូវបាន | អ្នកប្រើប្រាស់ | ក្នុង | ហ្វេសប៊ុក | ធ្វើ | ការចែករំលែក | ជាង | ២ | មុឺ | ន | ៥ | ពាន់ | ដង | បាត់ | ទៅ | ហើយ | សឹងតែ | មិន | គួរឲ្យ | ជឿ | ។
PRED: ក្នុងចំណោម | រូប | ជាច្រើន | សន្លឹក | នោះ | គេ | ប្រទះ | ឃើញ | រូប | តែ | មួយ | សន្លឹក | គត់ | ដែល | ធ្វើ | ឲ្យ | មហាជន | ជាច្រើន | មាន | ការ | ចាប់អារម្មណ៍ | ជា | ខ្លាំង | រហូតមកដល់ | ថ្ងៃ | ទី | ១០ | ខែ | កក្កដា | ឆ្នាំ | ២០១៩ | នេះ | រូប | នេះ | ត្រូវ | បាន | អ្នកប្រើប្រាស់ | ក្នុង | ហ្វេ | ស | ប៊ុ | ក | ធ្វើការ | ចែករំលែក | ជាង | ២ | មុឺ | ន | ៥ | ពាន់ | ដង | បាត់ | ទៅ | ហើយ | សឹងតែ | មិន | គួរ | ឲ្យ | ជឿ | ។
```

```
GOLD: ក្នុង | នោះ | ស្រាប់តែ | ថ្មី | ៗ | នេះ | មាន | វីដេអូ | ក្រៅ | ឆាក | របស់ | តារា | តារា | ស្រី | រូប | នេះ | សម្ដែង | ជាមួយនឹង | សត្វ | ពស់ | ជាច្រើន | ធ្វើឲ្យ | អ្នកទស្សនា | ឃើញ | ហើយ | ពិតជា | ស្រៀវ | ជំនួស | នាង | ខ្លាំង | ណាស់ | ហើយ | ទម្រាំតែ | ថត | ចប់ | នាង | ត្រូវ | គេ | យក | សត្វ | ពស់ | ជាច្រើន | មក | ដាក់ | លើ | ខ្លួន | ថែម | ទៀត | ផង | ។
PRED: ក្នុង | នោះ | ស្រាប់តែ | ថ្មី | ៗ | នេះ | មាន | វីដេអូ | ក្រៅ | ឆាក | របស់ | តារា | តារា | ស្រី | រូប | នេះ | សម្ដែង | ជាមួយនឹង | សត្វ | ពស់ | ជាច្រើន | ធ្វើ | ឲ្យ | អ្នក | ទស្សនា | ឃើញ | ហើយ | ពិតជា | ស្រៀវ | ជំនួស | នាង | ខ្លាំង | ណាស់ | ហើយ | ទម្រាំ | តែ | ថត | ចប់ | នាង | ត្រូវ | គេ | យក | សត្វ | ពស់ | ជាច្រើន | មក | ដាក់ | លើ | ខ្លួន | ថែមទៀត | ផង | ។
```

### Unknown Khmer span

Predicted output contains unknown Khmer spans, indicating dictionary coverage or fallback weakness.

```
GOLD: ក្នុង | ចំណោម | រូប | ជាច្រើន | សន្លឹក | នោះ | គេ | ប្រទះឃើញ | រូប | តែ | មួយ | សន្លឹក | គត់ | ដែល | ធ្វើឲ្យ | មហាជន | ជាច្រើន | មាន | ការចាប់អារម្មណ៍ | ជាខ្លាំង | រហូតមកដល់ | ថ្ងៃទី | ១០ | ខែកក្កដា | ឆ្នាំ | ២០១៩ | នេះ | រូប | នេះ | ត្រូវបាន | អ្នកប្រើប្រាស់ | ក្នុង | ហ្វេសប៊ុក | ធ្វើ | ការចែករំលែក | ជាង | ២ | មុឺ | ន | ៥ | ពាន់ | ដង | បាត់ | ទៅ | ហើយ | សឹងតែ | មិន | គួរឲ្យ | ជឿ | ។
PRED: ក្នុងចំណោម | រូប | ជាច្រើន | សន្លឹក | នោះ | គេ | ប្រទះ | ឃើញ | រូប | តែ | មួយ | សន្លឹក | គត់ | ដែល | ធ្វើ | ឲ្យ | មហាជន | ជាច្រើន | មាន | ការ | ចាប់អារម្មណ៍ | ជា | ខ្លាំង | រហូតមកដល់ | ថ្ងៃ | ទី | ១០ | ខែ | កក្កដា | ឆ្នាំ | ២០១៩ | នេះ | រូប | នេះ | ត្រូវ | បាន | អ្នកប្រើប្រាស់ | ក្នុង | ហ្វេ | ស | ប៊ុ | ក | ធ្វើការ | ចែករំលែក | ជាង | ២ | មុឺ | ន | ៥ | ពាន់ | ដង | បាត់ | ទៅ | ហើយ | សឹងតែ | មិន | គួរ | ឲ្យ | ជឿ | ។
```

```
GOLD: តោះ | ! | ទៅ | ទស្សនា | វីដេអូ | ខាងក្រោម | នេះ | ទាំងអស់ | គ្នា | ៖ | អត្ថបទ | ដោយ | ៖ | សុីវលី | កីឡាករ | ១០ | រូប | ដែល | ផ្ទេរ | ទៅ | ចិន | ក្នុង | តម្លៃ | ខ្លួន | ខ្ពស់ | ជាង | គេ
PRED: តោះ | ! | ទៅ | ទស្សនា | វីដេអូ | ខាងក្រោម | នេះ | ទាំងអស់គ្នា | ៖ | អត្ថបទ | ដោយ | ៖ | សុី | វលី | កីឡាករ | ១០ | រូប | ដែល | ផ្ទេរ | ទៅ | ចិន | ក្នុង | តម្លៃ | ខ្លួន | ខ្ពស់ | ជាងគេ
```

```
GOLD: ជាក់ស្ដែង | កាលពី | ប៉ុន្មាន | ថ្ងៃ | នេះ | តារា | សម្ដែង | ស្រី | ស៊ិចស៊ | កញ្ញា | ដួង | ម៉ានិច | និង | តារាចម្រៀង | ប្រុស | ក្មេងខ្ចី | កូន | កាត់ | ថៃ | អតិជាតិ | បុត្រ | បាន | បង្ហោះ | រូបភាព | ជាច្រើន | ធ្វើឲ្យ | បណ្ដាហ្វេន | ៗ | របស់ | ខ្លួន | ទស្សនា | រួច | ស្ទើរតែ | លើសជាតិ | ស្ករ | ។
PRED: ជាក់ស្ដែង | កាលពី | ប៉ុន្មាន | ថ្ងៃ | នេះ | តារា | សម្ដែង | ស្រី | ស៊ិ | ច | ស៊ | កញ្ញា | ដួង | ម៉ា | និច | និង | តារា | ចម្រៀង | ប្រុស | ក្មេង | ខ្ចី | កូន | កាត់ | ថៃ | អតិ | ជាតិ | បុត្រ | បាន | បង្ហោះ | រូបភាព | ជាច្រើន | ធ្វើ | ឲ្យ | បណ្ដា | ហ្វេ | ន | ៗ | របស់ | ខ្លួន | ទស្សនា | រួច | ស្ទើរតែ | លើស | ជាតិ | ស្ករ | ។
```

```
GOLD: ហើយ | អ្វី | ដែល | គួរឲ្យ | ចាប់អារម្មណ៍ | ខ្លាំង | បំផុត | នោះ | គឺ | ស្រាប់តែ | ឃើញ | រូបភាព | ច្បាស់ | មួយ | សន្លឹក | របស់ | អ្នក | ទាំង | ពីរ | ដោយ | ក្នុង | នោះ | គឺ | ឃើញ | អ្នកនាង | ម៉ានិច | មាន | ពាក់ | នូវ | ចិញ្ជៀន | មួយ | វង់ | ដែល | ធ្វើអោយ | ហ្វែន | ៗ | ពោរពេញ | ដោយ | ការសង្ស័យ | ។
PRED: ហើយ | អ្វី | ដែល | គួរ | ឲ្យ | ចាប់អារម្មណ៍ | ខ្លាំង | បំផុត | នោះ | គឺ | ស្រាប់តែ | ឃើញ | រូបភាព | ច្បាស់ | មួយ | សន្លឹក | របស់ | អ្នក | ទាំងពីរ | ដោយ | ក្នុង | នោះ | គឺ | ឃើញ | អ្នក | នាង | ម៉ា | និច | មាន | ពាក់ | នូវ | ចិញ្ជៀន | មួយ | វង់ | ដែល | ធ្វើ | អោយ | ហ្វែ | ន | ៗ | ពោរពេញ | ដោយ | ការ | សង្ស័យ | ។
```

```
GOLD: អាប៉េទីន | © | អាច | បំបាត់ | រោគសញ្ញា | អាល្លែ | ហ្ស៊ី | ផ្សេង | ៗ | ដូចជា | រលាក | ច្រមុះ | បណ្ដាល | ពី | អាល្លែ | ហ្ស៊ី | រលាក | សន្ធាន | ភ្នែក | ឡើង | ក្រហម | បណ្ដាល | ពី | អាល្លែ | ហ្ស៊ី | រមាស់ | ស្បែក | អាល្លែ | ហ្ស៊ី | ស្បែក | ផ្សេង | ៗ | ( | ដូចជា | កន្ទាល | ត្រអាក | ស្បែក | មាន | សត្វ | ទិច | ឬ | ខាំ | ) | ។
PRED: អា | ប៉េ | ទី | ន | © | អាច | បំបាត់ | រោគ | សញ្ញា | អា | ល្លែ | ហ្ស៊ី | ផ្សេង | ៗ | ដូចជា | រលាក | ច្រមុះ | បណ្ដាល | ពី | អា | ល្លែ | ហ្ស៊ី | រលាក | សន្ធាន | ភ្នែក | ឡើង | ក្រហម | បណ្ដាល | ពី | អា | ល្លែ | ហ្ស៊ី | រមាស់ | ស្បែក | អា | ល្លែ | ហ្ស៊ី | ស្បែក | ផ្សេង | ៗ | ( | ដូចជា | កន្ទាលត្រអាក | ស្បែក | មាន | សត្វ | ទិច | ឬ | ខាំ | ) | ។
```

### Latin run handling

Latin words or names appear in the gold text but the normalized input often lacks the spaces needed to match the gold token boundaries.

```
GOLD: សូម | ទស្សនា | រូបភាព | ខាងក្រោម | តើ | អ្នក | មានអារម្មណ៍ | យ៉ាងណា | ? | China | 's | Largesse | in | Tonga | Threatens | Future | of | Pacific
PRED: សូម | ទស្សនា | រូបភាព | ខាងក្រោម | តើ | អ្នក | មាន | អារម្មណ៍ | យ៉ាងណា | ? | China | ' | sLargesseinTongaThreatensFutureofPacific
```

```
GOLD: NUKU | 'ALOFA | , | TONGA | - | The | days | unfold | at | a | leisurely | pace | in | Tonga | , | a | South | Pacific | archipelago | with | no | traffic | lights | or | fast | - | food | chains | . | Snuffling | pigs | roam | dusty | roads | that | wind | through | villages | dotted | with | churches | . | Yet | even | in | this | far | - | flung | island | kingdom | there | are | signs | that | a | battle | for | power | and | influence | is | heating | up | among | much | larger | nations | - | and | Tonga | may | end | up | paying | the | price | . | In | the | capital | , | Nuku | 'alofa | , | government | officials | work | in | a | shiny | new | office | block | - | an | $ | 11 | million | gift | from | China | that | is | rivaled | in | grandeur | only | by | China | 's | imposing | new | embassy | complex | . | Dozens | of | Tongan | bureaucrats | take | all | - | expenses | - | paid | training | trips | to | Beijing | each | year | , | and | China | has | laid | out | millions | of | dollars | to | bring | 107 | Tongan | athletes | and | coaches | to | a | training | camp | in | China | 's | Sichuan | province | ahead | of | this | month | 's | Pacific | Games | in | Sam ... [truncated]
PRED: NUKU | ' | ALOFA | , | TONGA | - | ThedaysunfoldataleisurelypaceinTonga | , | aSouthPacificarchipelagowithnotrafficlightsorfast | - | foodchains | . | Snufflingpigsroamdustyroadsthatwindthroughvillagesdottedwithchurches | . | Yeteveninthisfar | - | flungislandkingdomtherearesignsthatabattleforpowerandinfluenceisheatingupamongmuchlargernations | - | andTongamayenduppayingtheprice | . | Inthecapital | , | Nuku | ' | alofa | , | governmentofficialsworkinashinynewofficeblock | - | an | $ | 11 | milliongiftfromChinathatisrivaledingrandeuronlybyChina | ' | simposingnewembassycomplex | . | DozensofTonganbureaucratstakeall | - | expenses | - | paidtrainingtripstoBeijingeachyear | , | andChinahaslaidoutmillionsofdollarstobring | 107 | TonganathletesandcoachestoatrainingcampinChina | ' | sSichuanprovinceaheadofthismonth | ' | sPacificGamesinSamoa | . | " | Thebestfacilities | . | Thegym | , | thetrack | , | andalotofequipmentwedon | ' | thavehereinTonga | , | " | saidTevitaFauonuku | , | thecountry | ' | sheadathleticcoach | . | " | Theaccommodation | : | lovely | , | beautiful | . | Andthemeals | . | Notonlythat | , | butChinagaveeachandeveryonesomemoney | . | Aperdiem | . | " | Chinaalsoof ... [truncated]
```

```
GOLD: កាលពី | ថ្ងៃទី | ០៥ | ខែកក្កដា | ឆ្នាំ | ២០១៩ | ម្ចាស់ | ហ្វេសប៊ុក | ម្នាក់ | ឈ្មោះ | “ | Mark | Bonnie | Salado | Wata | ” | បាន | បង្ហោះ | រូប | ជាង | ៧០ | សន្លឹក | ក្នុង | ថ្ងៃ | ទទួល | សញ្ញាប័ត្រ | ថ្នាក់ | បរិញ្ញាបត្រ | ផ្នែក | វិទ្យាសាស្ត្រ | ជីវសាស្ត្រ | ពី | សាកលវិទ្យាល័យ | Southeastern | Philippines | ( | Bachelor | of | Science | in | Biology | at | University | of | Southeastern | Philippines | ) | ជាមួយ | ស្នាមញញឹម | យ៉ាង | ស្រស់ស្អាត | ក្នុង | ថ្ងៃ | ពិសេស | របស់ | ខ្លួន | ។
PRED: កាលពី | ថ្ងៃ | ទី | ០៥ | ខែ | កក្កដា | ឆ្នាំ | ២០១៩ | ម្ចាស់ | ហ្វេ | ស | ប៊ុ | ក | ម្នាក់ | ឈ្មោះ | “ | MarkBonnieSaladoWata | ” | បាន | បង្ហោះ | រូប | ជាង | ៧០ | សន្លឹក | ក្នុង | ថ្ងៃ | ទទួល | សញ្ញាប័ត្រ | ថ្នាក់ | បរិញ្ញាបត្រ | ផ្នែក | វិទ្យាសាស្ត្រ | ជីវសាស្ត្រ | ពី | សាកលវិទ្យាល័យ | SoutheasternPhilippines | ( | BachelorofScienceinBiologyatUniversityofSoutheasternPhilippines | ) | ជាមួយ | ស្នាម | ញញឹម | យ៉ាង | ស្រស់ | ស្អាត | ក្នុង | ថ្ងៃ | ពិសេស | របស់ | ខ្លួន | ។
```

```
GOLD: កីឡាករ | ១០ | រូប | ដែល | ផ្ទេរ | ទៅ | ចិន | ក្នុង | តម្លៃ | ខ្លួន | ខ្ពស់ | ជាង | គេ | ខាងក្រោម | នេះ | ជា | បណ្ដា | កីឡាករ | ទាំង | ១០ | រូប | ដែល | ផ្ទេរ | ទៅ | លេង | នៅ | ប្រទេស | ចិន | ក្នុង | តម្លៃ | ខ្លួន | ខ្ពស់ | ជាង | គេ | ៖ | ១០. | Odion | Ighalo | ៖ | ផ្ទេរ | ពី | ក្លឹប | Watford | ទៅកាន់ | CC | Yatai | កាលពី | រដូវកាល | ២០១៦ | / | ១៧ | ក្នុង | តម្លៃ | ខ្លួន | ២៥ | លាន | ដុល្លារ | ។
PRED: កីឡាករ | ១០ | រូប | ដែល | ផ្ទេរ | ទៅ | ចិន | ក្នុង | តម្លៃ | ខ្លួន | ខ្ពស់ | ជាងគេ | ខាងក្រោម | នេះ | ជា | បណ្ដា | កីឡាករ | ទាំង | ១០ | រូប | ដែល | ផ្ទេរ | ទៅលេង | នៅ | ប្រទេស | ចិន | ក្នុង | តម្លៃ | ខ្លួន | ខ្ពស់ | ជាងគេ | ៖ | ១០ | . | OdionIghalo | ៖ | ផ្ទេរ | ពី | ក្លឹប | Watford | ទៅកាន់ | CCYatai | កាលពី | រដូវ | កាល | ២០១៦ | / | ១៧ | ក្នុង | តម្លៃ | ខ្លួន | ២៥ | លាន | ដុល្លារ | ។
```

```
GOLD: ៩. | Marko | Arnautovic | ៖ | ផ្ទេរ | ពី | ក្លឹប | West | Ham | ទៅកាន់ | Guangzhou | Evergrande | កាលពី | រដូវកាល | ២០១៩ | / | ២០ | ក្នុង | តម្លៃ | ខ្លួន | ២៧ | លាន | ដុល្លារ | ។
PRED: ៩ | . | MarkoArnautovic | ៖ | ផ្ទេរ | ពី | ក្លឹប | WestHam | ទៅកាន់ | GuangzhouEvergrande | កាលពី | រដូវ | កាល | ២០១៩ | / | ២០ | ក្នុង | តម្លៃ | ខ្លួន | ២៧ | លាន | ដុល្លារ | ។
```

### Normalization drift

The normalized text differs from the raw gold text, so token comparison mixes segmentation errors with spelling/order normalization differences.

```
GOLD: សាស្រ្តាចារ្យ | Anne | … | វិធីសាស្រ្ត | ធម្មជាតិ | ដែល | មិន | ប្រើ | ថ្នាំ | … | ជំងឺ | ក្រិន | សរសៃ | ឈាម | កើតឡើង | ដោយសារ | សរសៃ | ឈាម | អាក់ទែ | ប្រែក្លាយទៅជា | រឹង | និង | រួម | តូច | … | ដើម្បី | កាត់បន្ថយ | ការប្រឈមមុខ | នឹង | ជំងឺ | ក្រិន | ថ្លើម | អ្នក | ត្រូវ | ធ្វើ | យ៉ាងណា | ថែទាំ | សុខភាព | ថ្លើម | របស់ | អ្នក | អោយ | បាន | ល្អ | តាម | ការអនុវត្ត | ដូច | ខាងក្រោម | នេះ | ។
PRED: សាស្ត្រាចារ្យ | Anne | … | វិធីសាស្ត្រ | ធម្មជាតិ | ដែល | មិន | ប្រើ | ថ្នាំ | … | ជំងឺ | ក្រិន | សរសៃ | ឈាម | កើតឡើង | ដោយសារ | សរសៃ | ឈាម | អាក់ | ទែ | ប្រែ | ក្លាយទៅជា | រឹង | និង | រួម | តូច | … | ដើម្បី | កាត់បន្ថយ | ការ | ប្រឈមមុខ | នឹង | ជំងឺ | ក្រិនថ្លើម | អ្នក | ត្រូវ | ធ្វើ | យ៉ាងណា | ថែទាំ | សុខភាព | ថ្លើម | របស់ | អ្នក | អោយ | បាន | ល្អ | តាម | ការ | អនុវត្ត | ដូច | ខាងក្រោម | នេះ | ។
```

```
GOLD: ប្រភព | ៖ | Aiy | Somoun | - | អៃ | សំអូន | អភិបាល | ខេត្ត | កំពង់ចាម | បន្ដ | ចុះ | ពិនិត្យ | ភូមិសាស្រ្ត | ដាក់ | លូ | ក្នុង | សង្កាត់ | សំបូរ | មាស | ក្រុង | កំពង់ចាម
PRED: ប្រភព | ៖ | AiySomoun | - | អៃ | សំ | អូន | អភិបាល | ខេត្ត | កំពង់ចាម | បន្ដ | ចុះ | ពិនិត្យ | ភូមិសាស្ត្រ | ដាក់ | លូ | ក្នុង | សង្កាត់ | សំបូរ | មាស | ក្រុង | កំពង់ចាម
```

```
GOLD: ( | កំពង់ចាម | ) | ៖ | អភិបាល | ខេត្ត | កំពង់ចាម | លោក | អ៊ុន | ចាន់ | ដា | នា | រសៀល | ថ្ងៃទី | ១០ | ខែកក្កដា | ឆ្នាំ | ២០១៩ | នេះ | បាន | ដឹកនាំ | ក្រុមការងារ | មន្ទីរ | ស្ថាប័ន | ពាក់ព័ន្ធ | ក្នុង | ខេត្ត | ចុះ | ពិនិត្យ | ភូមិសាស្រ្ត | ដាក់ | លូ | ប្រវែង | ជាង | ៣,០០០ | ម៉ែត្រ | នៅក្នុង | សង្កាត់ | សំបួរ | មាស | ក្រុង | កំពង់ចាម | ។
PRED: ( | កំពង់ចាម | ) | ៖ | អភិបាល | ខេត្ត | កំពង់ចាម | លោក | អ៊ុន | ចាន់ | ដា | នា | រសៀល | ថ្ងៃ | ទី | ១០ | ខែ | កក្កដា | ឆ្នាំ | ២០១៩ | នេះ | បាន | ដឹកនាំ | ក្រុម | ការងារ | មន្ទីរ | ស្ថាប័ន | ពាក់ព័ន្ធ | ក្នុង | ខេត្ត | ចុះ | ពិនិត្យ | ភូមិសាស្ត្រ | ដាក់ | លូ | ប្រវែង | ជាង | ៣,០០០ | ម៉ែត្រ | នៅក្នុង | សង្កាត់ | សំបួរមាស | ក្រុង | កំពង់ចាម | ។
```

```
GOLD: មន្ត្រី | រដ្ឋបាល | សាលា | ខេត្ត | កំពង់ចាម | បាន | ឲ្យដឹង | ថា | កន្លងមក | ផ្លូវ | ពី | នាង | គង្ហីង | ដល់ | ភូមិ | ព្រែក | ដើម | ចាន់ | មាន | ទឹក | ដក់ | នៅ | ពេល | ដែល | ភ្លៀង | ធ្លាក់ | ហេតុ | ដូច្នេះហើយ | ទើប | លោក | អ៊ុន | ចាន់ | ដា | បាន | អញ្ជើញ | ចុះ | ពិនិត្យ | ភូមិសាស្រ្ត | និង | សម្រេច | រៀបចំ | ធ្វើ | ប្រព័ន្ធ | លូ | ។
PRED: មន្ត្រី | រដ្ឋបាល | សាលា | ខេត្ត | កំពង់ចាម | បាន | ឲ្យ | ដឹង | ថា | កន្លងមក | ផ្លូវ | ពី | នាងគង្ហីង | ដល់ | ភូមិ | ព្រែក | ដើម | ចាន់ | មាន | ទឹក | ដក់ | នៅពេលដែល | ភ្លៀង | ធ្លាក់ | ហេតុដូច្នេះហើយ | ទើប | លោក | អ៊ុន | ចាន់ | ដា | បាន | អញ្ជើញ | ចុះ | ពិនិត្យ | ភូមិសាស្ត្រ | និង | សម្រេច | រៀបចំ | ធ្វើ | ប្រព័ន្ធ | លូ | ។
```

```
GOLD: ក្រោយពី | បាន | ឃើញ | ដូចនេះ | ស្នងការដ្ឋាន | នគរបាល | រាជធានី | ភ្នំពេញ | បាន | បង្ហោះ | សារ | លើ | បណ្តាញ | សង្គម | ហ្វេសប៊ុក | របស់ | ខ្លួន | ថា | " | បន្ទាប់ពី | បាន | ឃេីញ | ព័ត៌មាន | ចុះផ្សាយ | នៅ | លេី | បណ្តាញ | សង្គម | រួច | មក | សមត្ថកិច្ច | កំពុងតែ | ធ្វេី | ការស្រាវជ្រាវ | រក | ជនរងគ្រោះ | ដេី | ម្បី | សាកសួរ | ព័ត៌មាន | បន្ថែម | ទាក់ទង | ទៅ | នឹង | ករណី | ហិង្សា | នេះ | បេី | បងប្អូន | ប្រជាពលរដ្ឋ | បាន | ស្គាល់ | ជនរងគ្រោះ | សូម | ជួយ | ប្រាប់ | ពី | អាសយដ្ឋាន | គាត់ | ផង | ដេី | ម្បីអោយ | សមត្ថកិច្ច | ជួយ | គាត់ | លេី | កិច្ចការ | នេះ | ។
PRED: ក្រោយពី | បាន | ឃើញ | ដូច | នេះ | ស្នងការដ្ឋាន | នគរបាល | រាជធានី | ភ្នំពេញ | បាន | បង្ហោះ | សារ | លើ | បណ្តាញ | សង្គម | ហ្វេ | ស | ប៊ុ | ក | របស់ | ខ្លួន | ថា | " | បន្ទាប់ពី | បាន | ឃើញ | ព័ត៌មាន | ចុះផ្សាយ | នៅ | លើ | បណ្តាញ | សង្គម | រួច | មក | សមត្ថកិច្ច | កំពុងតែ | ធ្វើ | ការស្រាវជ្រាវ | រក | ជនរងគ្រោះ | ដើម្បី | សាកសួរ | ព័ត៌មាន | បន្ថែម | ទាក់ទង | ទៅ | នឹង | ករណី | ហិង្សា | នេះ | បើ | បងប្អូន | ប្រជាពលរដ្ឋ | បាន | ស្គាល់ | ជនរងគ្រោះ | សូម | ជួយ | ប្រាប់ | ពី | អាសយដ្ឋាន | គាត់ | ផង | ដើម្បី | អោយ | សមត្ថកិច្ច | ជួយ | គាត់ | លើ | កិច្ចការ | នេះ | ។
```

### Numeric format handling

Number-like gold tokens include punctuation that is not always number-internal, such as list markers.

```
GOLD: NUKU | 'ALOFA | , | TONGA | - | The | days | unfold | at | a | leisurely | pace | in | Tonga | , | a | South | Pacific | archipelago | with | no | traffic | lights | or | fast | - | food | chains | . | Snuffling | pigs | roam | dusty | roads | that | wind | through | villages | dotted | with | churches | . | Yet | even | in | this | far | - | flung | island | kingdom | there | are | signs | that | a | battle | for | power | and | influence | is | heating | up | among | much | larger | nations | - | and | Tonga | may | end | up | paying | the | price | . | In | the | capital | , | Nuku | 'alofa | , | government | officials | work | in | a | shiny | new | office | block | - | an | $ | 11 | million | gift | from | China | that | is | rivaled | in | grandeur | only | by | China | 's | imposing | new | embassy | complex | . | Dozens | of | Tongan | bureaucrats | take | all | - | expenses | - | paid | training | trips | to | Beijing | each | year | , | and | China | has | laid | out | millions | of | dollars | to | bring | 107 | Tongan | athletes | and | coaches | to | a | training | camp | in | China | 's | Sichuan | province | ahead | of | this | month | 's | Pacific | Games | in | Sam ... [truncated]
PRED: NUKU | ' | ALOFA | , | TONGA | - | ThedaysunfoldataleisurelypaceinTonga | , | aSouthPacificarchipelagowithnotrafficlightsorfast | - | foodchains | . | Snufflingpigsroamdustyroadsthatwindthroughvillagesdottedwithchurches | . | Yeteveninthisfar | - | flungislandkingdomtherearesignsthatabattleforpowerandinfluenceisheatingupamongmuchlargernations | - | andTongamayenduppayingtheprice | . | Inthecapital | , | Nuku | ' | alofa | , | governmentofficialsworkinashinynewofficeblock | - | an | $ | 11 | milliongiftfromChinathatisrivaledingrandeuronlybyChina | ' | simposingnewembassycomplex | . | DozensofTonganbureaucratstakeall | - | expenses | - | paidtrainingtripstoBeijingeachyear | , | andChinahaslaidoutmillionsofdollarstobring | 107 | TonganathletesandcoachestoatrainingcampinChina | ' | sSichuanprovinceaheadofthismonth | ' | sPacificGamesinSamoa | . | " | Thebestfacilities | . | Thegym | , | thetrack | , | andalotofequipmentwedon | ' | thavehereinTonga | , | " | saidTevitaFauonuku | , | thecountry | ' | sheadathleticcoach | . | " | Theaccommodation | : | lovely | , | beautiful | . | Andthemeals | . | Notonlythat | , | butChinagaveeachandeveryonesomemoney | . | Aperdiem | . | " | Chinaalsoof ... [truncated]
```

```
GOLD: កីឡាករ | ១០ | រូប | ដែល | ផ្ទេរ | ទៅ | ចិន | ក្នុង | តម្លៃ | ខ្លួន | ខ្ពស់ | ជាង | គេ | ខាងក្រោម | នេះ | ជា | បណ្ដា | កីឡាករ | ទាំង | ១០ | រូប | ដែល | ផ្ទេរ | ទៅ | លេង | នៅ | ប្រទេស | ចិន | ក្នុង | តម្លៃ | ខ្លួន | ខ្ពស់ | ជាង | គេ | ៖ | ១០. | Odion | Ighalo | ៖ | ផ្ទេរ | ពី | ក្លឹប | Watford | ទៅកាន់ | CC | Yatai | កាលពី | រដូវកាល | ២០១៦ | / | ១៧ | ក្នុង | តម្លៃ | ខ្លួន | ២៥ | លាន | ដុល្លារ | ។
PRED: កីឡាករ | ១០ | រូប | ដែល | ផ្ទេរ | ទៅ | ចិន | ក្នុង | តម្លៃ | ខ្លួន | ខ្ពស់ | ជាងគេ | ខាងក្រោម | នេះ | ជា | បណ្ដា | កីឡាករ | ទាំង | ១០ | រូប | ដែល | ផ្ទេរ | ទៅលេង | នៅ | ប្រទេស | ចិន | ក្នុង | តម្លៃ | ខ្លួន | ខ្ពស់ | ជាងគេ | ៖ | ១០ | . | OdionIghalo | ៖ | ផ្ទេរ | ពី | ក្លឹប | Watford | ទៅកាន់ | CCYatai | កាលពី | រដូវ | កាល | ២០១៦ | / | ១៧ | ក្នុង | តម្លៃ | ខ្លួន | ២៥ | លាន | ដុល្លារ | ។
```

```
GOLD: ៩. | Marko | Arnautovic | ៖ | ផ្ទេរ | ពី | ក្លឹប | West | Ham | ទៅកាន់ | Guangzhou | Evergrande | កាលពី | រដូវកាល | ២០១៩ | / | ២០ | ក្នុង | តម្លៃ | ខ្លួន | ២៧ | លាន | ដុល្លារ | ។
PRED: ៩ | . | MarkoArnautovic | ៖ | ផ្ទេរ | ពី | ក្លឹប | WestHam | ទៅកាន់ | GuangzhouEvergrande | កាលពី | រដូវ | កាល | ២០១៩ | / | ២០ | ក្នុង | តម្លៃ | ខ្លួន | ២៧ | លាន | ដុល្លារ | ។
```

```
GOLD: ៨. | Ramires | ៖ | ផ្ទេរ | ពី | ក្លឹប | Chelsea | ទៅកាន់ | Jiangsu | Suning | កាលពី | រដូវកាល | ២០១៥ | / | ១៦ | ក្នុង | តម្លៃ | ខ្លួន | ៣១ | លាន | ដុល្លារ | ។
PRED: ៨ | . | Ramires | ៖ | ផ្ទេរ | ពី | ក្លឹប | Chelsea | ទៅកាន់ | JiangsuSuning | កាលពី | រដូវ | កាល | ២០១៥ | / | ១៦ | ក្នុង | តម្លៃ | ខ្លួន | ៣១ | លាន | ដុល្លារ | ។
```

```
GOLD: ៧. | Anthony | Modeste | ៖ | ផ្ទេរ | ពី | ក្លឹប | FC | Koln | ទៅកាន់ | Tianjin | Tianhai | កាលពី | រដូវកាល | ២០១៨ | / | ១៩ | ក្នុង | តម្លៃ | ខ្លួន | ៣២ | លាន | ដុល្លារ | ។
PRED: ៧ | . | AnthonyModeste | ៖ | ផ្ទេរ | ពី | ក្លឹប | FCKoln | ទៅកាន់ | TianjinTianhai | កាលពី | រដូវ | កាល | ២០១៨ | / | ១៩ | ក្នុង | តម្លៃ | ខ្លួន | ៣២ | លាន | ដុល្លារ | ។
```

### Punctuation run handling

Runs such as ellipses are split differently from the benchmark gold tokens.

```
GOLD: In | the | winter | of | 2010, | a | 19 | - | year | - | old | Moroccan | man | named | Kacem | Ghazzali | logged | into | his | email | to | find | a | message | from | Facebook | informing | him | that | a | group | he | had | created | just | a | few | days | prior | had | been | removed | from | the | platform | without | explanation | . | The | group | , | entitled | “ | Jeunes | pour | la | s | é | paration | entre | Religion | et | Enseignement | ” | ( | or | “ | Youth | for | the | separation | of | religion | and | education | ”) | , | was | an | attempt | by | Ghazzali | to | organize | with | other | secularist | youth | in | the | pious | North | African | kingdom | , | but | it | was | quickly | thwarted | . | When | Ghazzali | wrote | to | Facebook | to | complain | about | the | censorship | , | he | found | his | personal | profile | taken | down | as | well | . | Back | then | , | there | was | no | appeals | system | , | but | after | I | wrote | about | the | story | , | Ghazzali | was | able | to | get | his | accounts | back | . | Others | haven | ’ | t | been | so | lucky | . | In | the | years | since | , | I | ’ | ve | heard | from | hundreds | of | activist ... [truncated]
PRED: Inthewinterof | 2010 | , | a | 19 | - | year | - | oldMoroccanmannamedKacemGhazzaliloggedintohisemailtofindamessagefromFacebookinforminghimthatagrouphehadcreatedjustafewdayspriorhadbeenremovedfromtheplatformwithoutexplanation | . | Thegroup | , | entitled | “ | Jeunespourlas | é | parationentreReligionetEnseignement | ” | ( | or | “ | Youthfortheseparationofreligionandeducation | ” | ) | , | wasanattemptbyGhazzalitoorganizewithothersecularistyouthinthepiousNorthAfricankingdom | , | butitwasquicklythwarted | . | WhenGhazzaliwrotetoFacebooktocomplainaboutthecensorship | , | hefoundhispersonalprofiletakendownaswell | . | Backthen | , | therewasnoappealssystem | , | butafterIwroteaboutthestory | , | Ghazzaliwasabletogethisaccountsback | . | Othershaven | ’ | tbeensolucky | . | Intheyearssince | , | I | ’ | veheardfromhundredsofactivists | , | artists | , | andaveragefolkswhofoundtheirsocialmediapostsoraccountsdeleted | — | sometimesforviolatingsomearcaneproprietaryrule | , | sometimesattheorderofagovernmentorcourt | , | othertimesfornodiscerniblereasonatall | . | ThearchitectsofSiliconValley | ’ | sbigsocialmediaplatformsneverimaginedthey | ’ | dsomedaybetheglobalspeechpolice | . | And ... [truncated]
```

```
GOLD: ( | ពោធិ៍សាត់ | )៖ | លោក | ម៉ៅ | ធ | និន | អភិបាល | នៃ | គណៈអភិបាល | ខេត្ត | ពោធិ៍សាត់ | នា | ថ្ងៃទី | ១០ | ខែកក្កដា | ឆ្នាំ | ២០១៩ | នេះ | បាន | ដឹកនាំ | កិច្ចប្រជុំ | ស្តីពី | ការធ្វើ | អត្តសញ្ញាណកម្ម | ដី | រដ្ឋ | ដែល | មាន | ការសម្រេច | ពី | រាជ | រដ្ឋាភិបាល | កម្ពុជា | ( | សជណ | ) | ក្នុង | គោលបំណង | ផ្តល់ | សម្បទាន | ដី | សង្គមកិច្ច | សម្រាប់ | ប្រជាពលដ្ឋ | ក្រីក្រ | នៅក្នុង | ស្រុក | ក្រគរ | ដែល | មាន | ទំហំ | ផ្ទៃដី | សរុប | ៥,៤០១ | ហិកតា | ស្ថិត | ក្នុង | ឃុំ | អន្សា | ចំបក់ | និង | ឃុំ | ត្នោត | ជុំ | ស្រុក | ក្រគរ | ខេត្ត | ពោធិ៍សាត់ | ។
PRED: ( | ពោធិ៍សាត់ | ) | ៖ | លោក | ម៉ៅ | ធនិន | អភិបាល | នៃ | គណៈ | អភិបាល | ខេត្ត | ពោធិ៍សាត់ | នា | ថ្ងៃ | ទី | ១០ | ខែ | កក្កដា | ឆ្នាំ | ២០១៩ | នេះ | បាន | ដឹកនាំ | កិច្ចប្រជុំ | ស្តីពី | ការ | ធ្វើ | អត្តសញ្ញាណ | កម្ម | ដី | រដ្ឋ | ដែល | មាន | ការ | សម្រេច | ពី | រាជរដ្ឋាភិបាល | កម្ពុជា | ( | ស | ជណ | ) | ក្នុង | គោលបំណង | ផ្តល់ | សម្បទាន | ដី | សង្គមកិច្ច | សម្រាប់ | ប្រជា | ពល | ដ្ឋ | ក្រីក្រ | នៅក្នុង | ស្រុក | ក្រគរ | ដែល | មាន | ទំហំ | ផ្ទៃដី | សរុប | ៥,៤០១ | ហិកតា | ស្ថិត | ក្នុង | ឃុំ | អន្សាចំបក់ | និង | ឃុំ | ត្នោតជុំ | ស្រុក | ក្រគរ | ខេត្ត | ពោធិ៍សាត់ | ។
```

```
GOLD: ថ្វីត្បិត | តែ | អ្នកស្រី | Collins | មិន | បាន | បញ្ជាក់ | ថា | តើ | លិខិត | ណែនាំ | ថ្មី | នោះ | នឹង | ត្រូវ | ចាប់ផ្ដើម | អនុវត្ត | នៅ | ពេលណា | ក៏ដោយ | ក៏ | អ្នកស្រី | បាន | និយាយ | ថា | « | ការណ៍ | នេះ | នឹង | ជួយ | ពន្លឿន | ដំណើរការ | ត្រួតពិនិត្យ | ឲ្យ | កាន់តែ | លឿន | និង | ជួយ | ទប់ស្កាត់ | ការរាំងស្ទះ | ការងារ | »៕
PRED: ថ្វី | ត្បិត | តែ | អ្នកស្រី | Collins | មិន | បាន | បញ្ជាក់ | ថា | តើ | លិខិត | ណែនាំ | ថ្មី | នោះ | នឹង | ត្រូវ | ចាប់ផ្ដើម | អនុវត្ត | នៅពេល | ណា | ក៏ | ដោយ | ក៏ | អ្នកស្រី | បាន | និយាយ | ថា | « | ការណ៍ | នេះ | នឹង | ជួយ | ពន្លឿន | ដំណើរការ | ត្រួតពិនិត្យ | ឲ្យ | កាន់តែ | លឿន | និង | ជួយ | ទប់ | ស្កាត់ | ការ | រាំង | ស្ទះ | ការងារ | » | ៕
```

```
GOLD: ហើយ | យើង | ក៏ | ចង់ឲ្យ | ពួកគេ | ដឹង | ថា | យើង | នឹង | គាំទ្រ | អ្នក | រាល់គ្នា | ក្រុមគ្រួសារ | របស់ | យើង | សហគមន៍ | របស់ | យើង | និង | ខ្លួន | យើង | ព្រោះថា | បើ | ទោះជា | យើង | គ្មាន | ឯកសារ | ក៏ | យើង | មិន | ខ្លាច | នោះ | ដែរ | »៕
PRED: ហើយ | យើង | ក៏ | ចង់ | ឲ្យ | ពួកគេ | ដឹង | ថា | យើង | នឹង | គាំទ្រ | អ្នករាល់គ្នា | ក្រុមគ្រួសារ | របស់ | យើង | សហគមន៍ | របស់ | យើង | និង | ខ្លួន | យើង | ព្រោះ | ថា | បើ | ទោះ | ជា | យើង | គ្មាន | ឯកសារ | ក៏ | យើង | មិន | ខ្លាច | នោះ | ដែរ | » | ៕
```

```
GOLD: ( | ( | រូបភាព | មុនពេល | កេីត | ហេតុ | នៅ | មេគង្គ | វីយូ | )) | " | ។
PRED: ( | ( | រូបភាព | មុន | ពេល | កើតហេតុ | នៅ | មេគង្គ | វី | យូ | ) | ) | " | ។
```

### Other

The sentence mismatched, but none of the current coarse classifiers explained it.

```
GOLD: សូម | អរគុណ | ! | ! | ! | " | ។
PRED: សូម | អរគុណ | !!! | " | ។
```

```
GOLD: អាសូរ | ក្មេង | ណាស់ | 😥😥 | " | ។
PRED: អាសូរ | ក្មេង | ណាស់ | 😥 | 😥 | " | ។
```

```
GOLD: ព្រឹទ្ធសភា | បើក | សម័យ | ប្រជុំ | ពេញ | អង្គ | ពិនិត្យ | និង | ឱ្យ | យោបល់ | លើ | សេចក្តីព្រាង | ច្បាប់ | ចំនួន | ៥
PRED: ព្រឹទ្ធសភា | បើក | សម័យ | ប្រជុំ | ពេញ | អង្គ | ពិនិត្យ | និង | ឱ្យ | យោបល់ | លើ | សេចក្តី | ព្រាងច្បាប់ | ចំនួន | ៥
```

```
GOLD: ដោយឡែក | អ្នក | មាន | សំណាង | ១ | រូប | ទៀត | ដែល | Chivas | ផ្ដល់ | សំណាង | ធ្វើ | ការជ្រើសរើស | ពី | បណ្ដាញ | សង្គម | Facebook | នោះ | គឺ | បាន | ទៅ | លើ | អតិថិជន | ឈ្មោះ | ហ៊ | គង | លីម | ។
PRED: ដោយឡែក | អ្នក | មាន | សំណាង | ១ | រូប | ទៀត | ដែល | Chivas | ផ្ដល់ | សំណាង | ធ្វើការ | ជ្រើសរើស | ពី | បណ្ដាញ | សង្គម | Facebook | នោះ | គឺ | បាន | ទៅ | លើ | អតិថិជន | ឈ្មោះ | ហ៊ | គង | លីម | ។
```

```
GOLD: ដោយឡែក | អ្នក | មាន | សំណាង | ១ | រូប | ទៀត | ដែល | Chivas | ផ្ដល់ | សំណាង | ធ្វើ | ការជ្រើសរើស | ពី | បណ្ដាញ | សង្គម | Facebook | នោះ | គឺ | បាន | ទៅ | លើ | អតិថិជន | ឈ្មោះ | ហ៊ | គង | លីម | ។
PRED: ដោយឡែក | អ្នក | មាន | សំណាង | ១ | រូប | ទៀត | ដែល | Chivas | ផ្ដល់ | សំណាង | ធ្វើការ | ជ្រើសរើស | ពី | បណ្ដាញ | សង្គម | Facebook | នោះ | គឺ | បាន | ទៅ | លើ | អតិថិជន | ឈ្មោះ | ហ៊ | គង | លីម | ។
```
