"use strict";
// Short, positive-reinforcement plans built on the app's own tools: whistle, clicker, sound board and bark alarm.
const COURSES = [
    {
        id: 'recall',
        icon: 'flag',
        title: 'Recall',
        intro: 'Charge the whistle first, then add distance and distraction one step at a time. Tick a step when your dog nails it.',
        steps: [
            ['Charge the whistle', 'Whistle, treat right away. Ten times, no commands.'],
            ['New rooms', 'Repeat the charging in two other rooms of the house.'],
            ['Catch them coming', 'Whistle as your dog already walks toward you. Treat on arrival.'],
            ['Out of sight', 'Whistle from another room. Big reward when they find you.'],
            ['Backyard', 'Add mild distractions outside, on a long line.'],
            ['Park on a line', 'Five recalls a session at the park, long line on.'],
            ['Fenced off-lead', 'Off-lead recall in a safe fenced area. Keep rewarding.'],
        ],
    },
    {
        id: 'quiet',
        icon: 'bark',
        title: 'Quiet',
        intro: 'Reward the pause, not the noise. The doorbell on the sound board and the bark alarm let you practise on cue.',
        steps: [
            ['Mark the silence', 'The moment your dog stops barking, even for a second, click and treat.'],
            ['Name it', 'Say "quiet" softly as the pause starts, then click and treat.'],
            ['Stretch it', 'Wait two seconds of quiet before you click, then five.'],
            ['Doorbell drill', 'Play the doorbell from the Kit tab, ask for quiet, reward the hush.'],
            ['Real visitors', 'Have a friend knock. Reward quiet at the door.'],
            ['While you are out', 'Leave for five minutes with the bark alarm on, then check the bark report.'],
        ],
    },
    {
        id: 'leave',
        icon: 'bone',
        title: 'Leave it',
        intro: 'Teach that backing off a treat pays better than grabbing it. Always reward from your other hand.',
        steps: [
            ['Closed fist', 'Hold a treat in a closed fist. Click the moment your dog backs off.'],
            ['Open hand', 'Same with the hand open. Close it if they dive in.'],
            ['Add the cue', 'Say "leave it" just before you show the treat.'],
            ['On the floor', 'Cover a treat on the floor with your foot. Click when they look away.'],
            ['Walk past', 'On lead, walk past a treat on the floor. Reward from your hand.'],
            ['Out and about', 'Practise on walks, starting with boring things like leaves.'],
        ],
    },
    {
        id: 'stay',
        icon: 'paw',
        title: 'Sit and stay',
        intro: 'Build one thing at a time: the sit, then how long, then how far. Release with "okay" every time.',
        steps: [
            ['Lure the sit', 'Move a treat up over their nose. Click as their bottom lands.'],
            ['Hand signal', 'Same move with an empty hand. Treat from the other hand.'],
            ['Add time', 'Wait two seconds in the sit before you click, then five.'],
            ['One step back', 'Step back once, step in, click and treat, then release.'],
            ['Add distance', 'Build to three steps away, then across the room.'],
            ['Distractions', 'Practise with a toy on the floor or the squeaky toy sound.'],
        ],
    },
    {
        id: 'lead',
        icon: 'heart',
        title: 'Loose lead',
        intro: 'A slack lead earns treats, a tight lead stops the walk. Start indoors where it is easy.',
        steps: [
            ['Reward the spot', 'Indoors, click and treat whenever your dog is beside your leg.'],
            ['A few steps', 'Walk a few steps. Click each time they keep up beside you.'],
            ['Be a tree', 'When the lead goes tight, stop. Click the moment it goes slack.'],
            ['Change direction', 'Turn and walk the other way. Click when they catch up.'],
            ['Quiet street', 'Short walks on a quiet street. Click often.'],
            ['Busier walks', 'Add busier places. Keep the treats coming for a slack lead.'],
        ],
    },
];
const course = (id) => COURSES.find((c) => c.id === id) ?? COURSES[0];
