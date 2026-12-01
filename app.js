

    const state = {

      gameData: null,

      selectedTopic: '',

      questionIndex: 0,

      selectedChoice: null,

      answered: false,

      totalCorrect: 0,

      totalAttempted: 0

    };


    const els = {

      questionCountLine:
        document.getElementById(
          'questionCountLine'
        ),

      status:
        document.getElementById(
          'status'
        ),

      topicSelect:
        document.getElementById(
          'topicSelect'
        ),

      gameCard:
        document.getElementById(
          'gameCard'
        ),

      finalCard:
        document.getElementById(
          'finalCard'
        ),

      photoBlock:
        document.getElementById(
          'photoBlock'
        ),

      questionImage:
        document.getElementById(
          'questionImage'
        ),

      subtopicLine:
        document.getElementById(
          'subtopicLine'
        ),

      questionProgress:
        document.getElementById(
          'questionProgress'
        ),

      totalScore:
        document.getElementById(
          'totalScore'
        ),

      questionText:
        document.getElementById(
          'questionText'
        ),

      bridgeDisplay:
        document.getElementById(
          'bridgeDisplay'
        ),

      choicesContainer:
        document.getElementById(
          'choicesContainer'
        ),

      submitBtn:
        document.getElementById(
          'submitBtn'
        ),

      nextBtn:
        document.getElementById(
          'nextBtn'
        ),

      finalScore:
        document.getElementById(
          'finalScore'
        ),

      finalDetail:
        document.getElementById(
          'finalDetail'
        ),

      playAgainBtn:
        document.getElementById(
          'playAgainBtn'
        ),

      shareBtn:
        document.getElementById(
          'shareBtn'
        ),

      shareStatus:
        document.getElementById(
          'shareStatus'
        )

    };


    document.addEventListener(
      'DOMContentLoaded',
      initApp
    );


    els.topicSelect.addEventListener(
      'change',
      () => {

        const topic =
          els.topicSelect.value;

        if (topic) {
          loadGameForTopic(topic);
        }

      }
    );


    els.submitBtn.addEventListener(
      'click',
      submitAnswer
    );


    els.nextBtn.addEventListener(
      'click',
      goNext
    );


    els.shareBtn.addEventListener(
      'click',
      shareResult
    );


    els.playAgainBtn.addEventListener(
      'click',
      () => {

        els.shareStatus.classList.add(
          'hidden'
        );

        els.shareStatus.textContent = '';

        if (state.selectedTopic) {

          loadGameForTopic(
            state.selectedTopic
          );

        }

      }
    );


    /*
     * Load the topic list from Column B.
     */

    let database = [];
    const CACHE_KEY = 'bridge-mc-database-v1';
    function validateDatabase(data) {
      if (!Array.isArray(data) || !data.length || !data.every(q => q.topic && q.question && q.answer && Array.isArray(q.choices) && q.choices.includes(q.answer))) throw new Error('Invalid or empty bridge.json');
      return data;
    }
    async function initApp() {
      setLoading(true);
      let source = 'Database loaded', backup = false;
      try {
        const response = await fetch('./bridge.json', {cache: 'no-store'});
        if (!response.ok) throw new Error('Database unavailable');
        database = validateDatabase(await response.json());
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(database)); backup = true; } catch (_) {}
      } catch (err) {
        try { database = validateDatabase(JSON.parse(localStorage.getItem(CACHE_KEY))); source = 'Offline backup loaded'; backup = true; }
        catch (_) { setStatus('Could not load bridge.json. Upload your exported database and reload.'); document.getElementById('databaseStatus').textContent = 'Database unavailable · v1.0'; return; }
      }
      const topics = [...new Set(database.map(q => q.topic))];
      document.getElementById('databaseStatus').textContent = `${source} · ${backup ? 'Offline backup available · ' : ''}${database.length} questions · ${topics.length} topics · v1.0`;
      populateTopicSelect(topics);
      els.topicSelect.value = topics[0];
      setLoading(false);
      loadGameForTopic(topics[0]);
    }
    function shuffleChoices(values) {
      const a = [...new Set(values)];
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    }

    function populateTopicSelect(topics) {

      els.topicSelect.innerHTML = '';


      topics.forEach(topic => {

        const option =
          document.createElement(
            'option'
          );


        option.value =
          topic;

        option.textContent =
          topic;


        els.topicSelect.appendChild(
          option
        );

      });

    }


    /*
     * Load all rows having the selected
     * Topic value in Column B.
     */

    function loadGameForTopic(topicName) {
      if (!topicName) return;
      resetState();
      state.selectedTopic = topicName;
      const questions = database.filter(q => q.topic === topicName).sort((a,b) => a.seq-b.seq).map(q => ({...q, choices: shuffleChoices(q.choices)}));
      state.gameData = {topic: topicName, totalQuestions: questions.length, questions};
      els.questionCountLine.textContent = `${questions.length} questions`;
      els.finalCard.classList.add('hidden');
      els.gameCard.classList.remove('hidden');
      setStatus(`${topicName} is ready.`);
      renderCurrentQuestion();
    }

    function resetState() {

      state.gameData = null;

      state.questionIndex = 0;

      state.selectedChoice = null;

      state.answered = false;

      state.totalCorrect = 0;

      state.totalAttempted = 0;

    }


    function getCurrentQuestion() {

      if (
        !state.gameData ||
        !state.gameData.questions
      ) {

        return null;

      }


      return (
        state.gameData.questions[
          state.questionIndex
        ] || null
      );

    }


    function updateScoreDisplays() {

      els.totalScore.textContent =
        `${state.totalCorrect} / ${state.totalAttempted}`;

    }


    function renderCurrentQuestion() {

      const question =
        getCurrentQuestion();


      if (!question) {

        showFinalScore();

        return;

      }


      state.selectedChoice =
        null;

      state.answered =
        false;


      /*
       * Optional image.
       */

      if (question.imageUrl) {

        els.questionImage.src =
          question.imageUrl;


        els.questionImage.alt =
          question.subTopic ||
          'Question image';


        els.photoBlock.classList.remove(
          'hidden'
        );

      } else {

        els.questionImage.src =
          '';


        els.photoBlock.classList.add(
          'hidden'
        );

      }


      /*
       * Display Topic + Sub-topic.
       */

      els.subtopicLine.textContent =
        [
          question.topic,
          question.subTopic
        ]
        .filter(Boolean)
        .join(' — ');


      /*
       * Overall topic question count.
       */

      els.questionProgress.textContent =
        `${state.questionIndex + 1} / ${state.gameData.totalQuestions}`;


      els.questionText.textContent =
        question.question;


      /*
       * Optional Column O content.
       */

      renderBridgeDisplay('');


      updateScoreDisplays();


      els.submitBtn.disabled =
        false;

      els.nextBtn.disabled =
        true;


      renderChoices(
        question.choices
      );

    }


    /*
     * Column O display.
     *
     * Hearts and diamonds are shown red.
     * If Column O is blank, the box disappears.
     */

    function renderBridgeDisplay(text) {

      if (!text) {

        els.bridgeDisplay.innerHTML =
          '';

        els.bridgeDisplay.classList.add(
          'hidden'
        );

        return;

      }


      const safe =
        escapeHtml(text);


      const formatted =
        safe

          .replace(
            /♥/g,
            '<span class="red-suit">♥</span>'
          )

          .replace(
            /♦/g,
            '<span class="red-suit">♦</span>'
          );


      els.bridgeDisplay.innerHTML =
        '<span class="explanation-heading">Example &amp; Explanation</span>' + formatted;


      els.bridgeDisplay.classList.remove(
        'hidden'
      );

    }


    function escapeHtml(text) {

      return String(text)

        .replace(
          /&/g,
          '&amp;'
        )

        .replace(
          /</g,
          '&lt;'
        )

        .replace(
          />/g,
          '&gt;'
        )

        .replace(
          /"/g,
          '&quot;'
        )

        .replace(
          /'/g,
          '&#039;'
        );

    }


    function renderChoices(choices) {

      els.choicesContainer.innerHTML =
        '';


      choices.forEach(choice => {

        const btn =
          document.createElement(
            'button'
          );


        btn.type =
          'button';


        btn.className =
          'choice-btn';


        btn.textContent =
          choice;


        btn.addEventListener(
          'click',
          () =>
            selectChoice(
              choice,
              btn
            )
        );


        els.choicesContainer.appendChild(
          btn
        );

      });

    }


    function selectChoice(
      choice,
      btnEl
    ) {

      if (state.answered) {
        return;
      }


      state.selectedChoice =
        choice;


      [
        ...els.choicesContainer.children
      ].forEach(btn => {

        btn.classList.remove(
          'selected'
        );

      });


      btnEl.classList.add(
        'selected'
      );

    }


    function submitAnswer() {

      if (state.answered) {
        return;
      }


      if (!state.selectedChoice) {

        setStatus(
          'Please choose an answer first.'
        );

        return;

      }


      const question =
        getCurrentQuestion();


      if (!question) {
        return;
      }


      state.answered =
        true;


      state.totalAttempted +=
        1;


      const isCorrect =
        state.selectedChoice ===
        question.answer;


      if (isCorrect) {

        state.totalCorrect +=
          1;


        setStatus(
          'Correct. Review the answer, then tap Next.'
        );

      } else {

        setStatus(
          'Review the correct answer, then tap Next.'
        );

      }


      markAnswers(
        question.answer,
        state.selectedChoice
      );
      renderBridgeDisplay(question.display);


      updateScoreDisplays();


      els.submitBtn.disabled =
        true;


      els.nextBtn.disabled =
        false;

    }


    function markAnswers(
      correctAnswer,
      selectedAnswer
    ) {

      [
        ...els.choicesContainer.children
      ].forEach(btn => {

        const text =
          btn.textContent;


        btn.disabled =
          true;


        if (
          text ===
          correctAnswer
        ) {

          btn.classList.add(
            'correct'
          );

        } else if (
          text ===
          selectedAnswer &&
          selectedAnswer !==
          correctAnswer
        ) {

          btn.classList.add(
            'incorrect'
          );

        }

      });

    }


    function goNext() {

      if (
        state.questionIndex <
        state.gameData.totalQuestions - 1
      ) {

        state.questionIndex +=
          1;


        renderCurrentQuestion();


        return;

      }


      showFinalScore();

    }


    function showFinalScore() {

      const total =
        state.gameData.totalQuestions;


      const percent =
        total
          ? Math.round(
              state.totalCorrect /
              total *
              100
            )
          : 0;


      const finalEmoji =
        getFinalEmoji(
          percent
        );


      els.gameCard.classList.add(
        'hidden'
      );


      els.finalCard.classList.remove(
        'hidden'
      );


      els.finalScore.textContent =
        `${finalEmoji} ${state.totalCorrect} / ${total} ${finalEmoji}`;


      els.finalDetail.textContent =
        `${state.selectedTopic} — ${percent}% correct`;


      setStatus(
        'Topic complete.'
      );

    }


    function getFinalEmoji(percent) {

      if (percent <= 20) {
        return '⬜';
      }

      if (percent <= 40) {
        return '🟨';
      }

      if (percent <= 60) {
        return '🟦';
      }

      if (percent <= 79) {
        return '🟩';
      }

      if (percent < 100) {
        return '🟪';
      }

      return '🟫';

    }


    function buildShareText() {

      const total =
        state.gameData.totalQuestions;


      const percent =
        total
          ? Math.round(
              state.totalCorrect /
              total *
              100
            )
          : 0;


      const emoji =
        getFinalEmoji(
          percent
        );


      return [

        'Bridge MC',

        state.selectedTopic,

        '',

        `${emoji} Final Score ${state.totalCorrect}/${total} ${emoji}`,

        `${percent}% correct`

      ].join('\n');

    }


    async function shareResult() {

      const text =
        buildShareText();


      const isIPhone =
        /iPhone|iPad|iPod/i
          .test(
            navigator.userAgent
          ) ||

        (
          navigator.platform ===
          'MacIntel' &&

          navigator.maxTouchPoints >
          1
        );


      if (
        isIPhone &&
        navigator.share
      ) {

        try {

          await navigator.share({
            text
          });


          showShareStatus(
            'Result shared.'
          );


          return;

        } catch (err) {
        }

      }


      if (
        navigator.clipboard &&
        window.isSecureContext
      ) {

        try {

          await navigator.clipboard.writeText(
            text
          );


          showShareStatus(
            'Result copied to clipboard.'
          );


          return;

        } catch (err) {
        }

      }


      fallbackCopyText(
        text
      );

    }


    function fallbackCopyText(text) {

      const temp =
        document.createElement(
          'textarea'
        );


      temp.value =
        text;


      temp.setAttribute(
        'readonly',
        ''
      );


      temp.style.position =
        'fixed';

      temp.style.top =
        '-9999px';

      temp.style.left =
        '-9999px';

      temp.style.opacity =
        '0';


      document.body.appendChild(
        temp
      );


      temp.focus();

      temp.select();


      temp.setSelectionRange(
        0,
        temp.value.length
      );


      let copied =
        false;


      try {

        copied =
          document.execCommand(
            'copy'
          );

      } catch (err) {
      }


      document.body.removeChild(
        temp
      );


      if (copied) {

        showShareStatus(
          'Result copied to clipboard.'
        );

      } else {

        showShareStatus(
          'Copy not available here.'
        );


        window.prompt(
          'Copy your result:',
          text
        );

      }

    }


    function showShareStatus(message) {

      els.shareStatus.textContent =
        message;


      els.shareStatus.classList.remove(
        'hidden'
      );

    }


    function setStatus(message) {

      els.status.textContent =
        message || '';

    }


    function setLoading(
      isLoading
    ) {

      els.topicSelect.disabled =
        isLoading;


      els.submitBtn.disabled =
        isLoading;


      els.nextBtn.disabled =
        isLoading ||
        !state.answered;

    }

  
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
els.questionImage.addEventListener("error", () => { els.photoBlock.classList.add("hidden"); setStatus("Question image unavailable."); });
