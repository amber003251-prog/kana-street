# 假名商店街

自学日语的网页应用，从五十音到 N1，可以装到手机桌面，断网也能用。学习进度只存在自己的手机里。

## 课程资料
- 词汇：[kotoba-jlpt](https://github.com/SeupLio/kotoba-jlpt)，来自 OpenJLPT、JMdict 和 KANJIDIC2（[EDRDG](https://www.edrdg.org/edrdg/licence.html)）、Jonathan Waller 的 JLPT 词表、[Tatoeba](https://tatoeba.org) 例句，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。中文意思、N5 和 N4 例句校对改写过
- 语法、阅读、听力：一部分来自 kotoba-jlpt，一部分自编
- 学习顺序参考 [wordfreq](https://github.com/rspeer/wordfreq) 的词频，CC BY-SA 4.0
- `d/` 里的课程数据（笔顺除外）按 CC BY-SA 4.0 提供
- 笔顺：[KanjiVG](https://kanjivg.tagaini.net)，Ulrich Apel，[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)，只取了笔画线条；`d/kana.json` 和 `d/k*.json` 里的笔顺按同一许可提供

JLPT 官方不公布词汇和语法范围，这里的分级是民间整理的。

## 录音和字体
- 假名录音：FUN Japanese Learning，[Kana Sounds](https://huggingface.co/datasets/arsalan-anwari/kana-sounds)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- 部分单词录音：[Tofugu 和 WaniKani](https://github.com/tofugu/japanese-vocabulary-pronunciation-audio)，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- 其他单词和句子是合成语音：Supertonic 3，个别单词是 VOICEVOX:No.7（限非商用）
- 录音调整过音量并裁掉了空白
- 字体：Zen Maru Gothic、Klee One、Shippori Mincho（[OFL 1.1](fonts/)），只保留了用到的字

## 修改
改完文件后运行 `python3 tools/build.py`，它会更新 `packs.js` 和 `sw.js` 里的版本，手机才会收到更新。`d/` 里的数组顺序就是学习进度的编号，只能往后加，不要插队或删除。
