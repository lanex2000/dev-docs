.class public final Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl;
.super Ljava/lang/Object;
.source "BL"

# interfaces
.implements Lcom/bilibili/player/tangram/basic/f;


# instance fields
.field public final a:Lkotlinx/coroutines/flow/MutableStateFlow;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Lkotlinx/coroutines/flow/MutableStateFlow<",
            "Ljava/lang/Float;",
            ">;"
        }
    .end annotation

    .annotation build Lorg/jetbrains/annotations/NotNull;
    .end annotation
.end field

.field public final b:Lkotlinx/coroutines/flow/MutableStateFlow;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Lkotlinx/coroutines/flow/MutableStateFlow<",
            "Ljava/lang/Float;",
            ">;"
        }
    .end annotation

    .annotation build Lorg/jetbrains/annotations/NotNull;
    .end annotation
.end field

.field public final c:Lkotlinx/coroutines/sync/Mutex;
    .annotation build Lorg/jetbrains/annotations/NotNull;
    .end annotation
.end field


# direct methods
.method public constructor <init>()V
    .registers 4

    .line 1
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 2
    .line 3
    .line 4
    const/high16 v0, 0x3f800000    # 1.0f

    .line 5
    .line 6
    invoke-static {v0}, Ljava/lang/Float;->valueOf(F)Ljava/lang/Float;

    .line 7
    .line 8
    .line 9
    move-result-object v0

    .line 10
    invoke-static {v0}, Lkotlinx/coroutines/flow/StateFlowKt;->MutableStateFlow(Ljava/lang/Object;)Lkotlinx/coroutines/flow/MutableStateFlow;

    .line 11
    .line 12
    .line 13
    move-result-object v0

    .line 14
    iput-object v0, p0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl;->a:Lkotlinx/coroutines/flow/MutableStateFlow;

    .line 15
    .line 16
    const/4 v0, 0x0

    .line 17
    invoke-static {v0}, Lkotlinx/coroutines/flow/StateFlowKt;->MutableStateFlow(Ljava/lang/Object;)Lkotlinx/coroutines/flow/MutableStateFlow;

    .line 18
    .line 19
    .line 20
    move-result-object v1

    .line 21
    iput-object v1, p0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl;->b:Lkotlinx/coroutines/flow/MutableStateFlow;

    .line 22
    .line 23
    const/4 v1, 0x0

    .line 24
    const/4 v2, 0x1

    .line 25
    invoke-static {v1, v2, v0}, Lkotlinx/coroutines/sync/MutexKt;->Mutex$default(ZILjava/lang/Object;)Lkotlinx/coroutines/sync/Mutex;

    .line 26
    .line 27
    .line 28
    move-result-object v0

    .line 29
    iput-object v0, p0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl;->c:Lkotlinx/coroutines/sync/Mutex;

    .line 30
    .line 31
    return-void
.end method


# virtual methods
.method public final a()F
    .registers 2

    .line 1
    iget-object v0, p0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl;->a:Lkotlinx/coroutines/flow/MutableStateFlow;

    .line 2
    .line 3
    invoke-interface {v0}, Lkotlinx/coroutines/flow/StateFlow;->getValue()Ljava/lang/Object;

    .line 4
    .line 5
    .line 6
    move-result-object v0

    .line 7
    check-cast v0, Ljava/lang/Number;

    .line 8
    .line 9
    invoke-virtual {v0}, Ljava/lang/Number;->floatValue()F

    .line 10
    .line 11
    .line 12
    move-result v0

    .line 13
    return v0
.end method

.method public final b(FLkotlin/coroutines/Continuation;)Ljava/lang/Object;
    .registers 11
    .param p2    # Lkotlin/coroutines/Continuation;
        .annotation build Lorg/jetbrains/annotations/NotNull;
        .end annotation
    .end param
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "(F",
            "Lkotlin/coroutines/Continuation<",
            "*>;)",
            "Ljava/lang/Object;"
        }
    .end annotation

    .annotation build Lorg/jetbrains/annotations/Nullable;
    .end annotation

    .line 1
    instance-of v0, p2, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;

    .line 2
    .line 3
    if-eqz v0, :cond_13

    .line 4
    .line 5
    move-object v0, p2

    .line 6
    check-cast v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;

    .line 7
    .line 8
    iget v1, v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;->label:I

    .line 9
    .line 10
    const/high16 v2, -0x80000000

    .line 11
    .line 12
    and-int v3, v1, v2

    .line 13
    .line 14
    if-eqz v3, :cond_13

    .line 15
    .line 16
    sub-int/2addr v1, v2

    .line 17
    iput v1, v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;->label:I

    .line 18
    .line 19
    goto :goto_18

    .line 20
    :cond_13
    new-instance v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;

    .line 21
    .line 22
    invoke-direct {v0, p0, p2}, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;-><init>(Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl;Lkotlin/coroutines/Continuation;)V

    .line 23
    .line 24
    .line 25
    :goto_18
    iget-object p2, v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;->result:Ljava/lang/Object;

    .line 26
    .line 27
    invoke-static {}, Lkotlin/coroutines/intrinsics/IntrinsicsKt;->getCOROUTINE_SUSPENDED()Ljava/lang/Object;

    .line 28
    .line 29
    .line 30
    move-result-object v1

    .line 31
    iget v2, v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;->label:I

    .line 32
    .line 33
    iget-object v3, p0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl;->b:Lkotlinx/coroutines/flow/MutableStateFlow;

    .line 34
    .line 35
    const/4 v4, 0x2

    .line 36
    const/4 v5, 0x1

    .line 37
    const/4 v6, 0x0

    .line 38
    if-eqz v2, :cond_48

    .line 39
    .line 40
    if-eq v2, v5, :cond_3d

    .line 41
    .line 42
    if-eq v2, v4, :cond_33

    .line 43
    .line 44
    new-instance p1, Ljava/lang/IllegalStateException;

    .line 45
    .line 46
    const-string p2, "call to \'resume\' before \'invoke\' with coroutine"

    .line 47
    .line 48
    invoke-direct {p1, p2}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    .line 49
    .line 50
    .line 51
    throw p1

    .line 52
    :cond_33
    iget-object p1, v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;->L$0:Ljava/lang/Object;

    .line 53
    .line 54
    check-cast p1, Lkotlinx/coroutines/sync/Mutex;

    .line 55
    .line 56
    :try_start_37
    invoke-static {p2}, Lkotlin/ResultKt;->throwOnFailure(Ljava/lang/Object;)V
    :try_end_3a
    .catchall {:try_start_37 .. :try_end_3a} :catchall_3b

    .line 57
    .line 58
    .line 59
    goto :goto_6d

    .line 60
    :catchall_3b
    move-exception p2

    .line 61
    goto :goto_77

    .line 62
    :cond_3d
    iget p1, v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;->F$0:F

    .line 63
    .line 64
    iget-object v2, v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;->L$0:Ljava/lang/Object;

    .line 65
    .line 66
    check-cast v2, Lkotlinx/coroutines/sync/Mutex;

    .line 67
    .line 68
    invoke-static {p2}, Lkotlin/ResultKt;->throwOnFailure(Ljava/lang/Object;)V

    .line 69
    .line 70
    .line 71
    move-object p2, v2

    .line 72
    goto :goto_5a

    .line 73
    :cond_48
    invoke-static {p2}, Lkotlin/ResultKt;->throwOnFailure(Ljava/lang/Object;)V

    .line 74
    .line 75
    .line 76
    iget-object p2, p0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl;->c:Lkotlinx/coroutines/sync/Mutex;

    .line 77
    .line 78
    iput-object p2, v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;->L$0:Ljava/lang/Object;

    .line 79
    .line 80
    iput p1, v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;->F$0:F

    .line 81
    .line 82
    iput v5, v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;->label:I

    .line 83
    .line 84
    invoke-interface {p2, v6, v0}, Lkotlinx/coroutines/sync/Mutex;->lock(Ljava/lang/Object;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    .line 85
    .line 86
    .line 87
    move-result-object v2

    .line 88
    if-ne v2, v1, :cond_5a

    .line 89
    .line 90
    return-object v1

    .line 91
    :cond_5a
    :goto_5a
    :try_start_5a
    invoke-static {p1}, Lkotlin/coroutines/jvm/internal/Boxing;->boxFloat(F)Ljava/lang/Float;

    .line 92
    .line 93
    .line 94
    move-result-object p1

    .line 95
    invoke-interface {v3, p1}, Lkotlinx/coroutines/flow/MutableStateFlow;->setValue(Ljava/lang/Object;)V
    :try_end_61
    .catchall {:try_start_5a .. :try_end_61} :catchall_7d

    .line 96
    .line 97
    .line 98
    :try_start_61
    iput-object p2, v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;->L$0:Ljava/lang/Object;

    .line 99
    .line 100
    iput v4, v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$retainTemporarySpeed$1;->label:I

    .line 101
    .line 102
    invoke-static {v0}, Lkotlinx/coroutines/DelayKt;->awaitCancellation(Lkotlin/coroutines/Continuation;)Ljava/lang/Object;

    .line 103
    .line 104
    .line 105
    move-result-object p1
    :try_end_69
    .catchall {:try_start_61 .. :try_end_69} :catchall_73

    .line 106
    if-ne p1, v1, :cond_6c

    .line 107
    .line 108
    return-object v1

    .line 109
    :cond_6c
    move-object p1, p2

    .line 110
    :goto_6d
    :try_start_6d
    new-instance p2, Lkotlin/KotlinNothingValueException;

    .line 111
    .line 112
    invoke-direct {p2}, Lkotlin/KotlinNothingValueException;-><init>()V

    .line 113
    .line 114
    .line 115
    throw p2
    :try_end_73
    .catchall {:try_start_6d .. :try_end_73} :catchall_3b

    .line 116
    :catchall_73
    move-exception p1

    .line 117
    move-object v7, p2

    .line 118
    move-object p2, p1

    .line 119
    move-object p1, v7

    .line 120
    :goto_77
    :try_start_77
    invoke-interface {v3, v6}, Lkotlinx/coroutines/flow/MutableStateFlow;->setValue(Ljava/lang/Object;)V

    .line 121
    .line 122
    .line 123
    throw p2
    :try_end_7b
    .catchall {:try_start_77 .. :try_end_7b} :catchall_7b

    .line 124
    :catchall_7b
    move-exception p2

    .line 125
    goto :goto_81

    .line 126
    :catchall_7d
    move-exception p1

    .line 127
    move-object v7, p2

    .line 128
    move-object p2, p1

    .line 129
    move-object p1, v7

    .line 130
    :goto_81
    invoke-interface {p1, v6}, Lkotlinx/coroutines/sync/Mutex;->unlock(Ljava/lang/Object;)V

    .line 131
    .line 132
    .line 133
    throw p2
.end method

.method public final k()Lkotlinx/coroutines/flow/Flow;
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()",
            "Lkotlinx/coroutines/flow/Flow<",
            "Ljava/lang/Float;",
            ">;"
        }
    .end annotation

    .annotation build Lorg/jetbrains/annotations/NotNull;
    .end annotation

    .line 1
    new-instance v0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$composedPlaySpeedFlow$1;

    .line 2
    .line 3
    const/4 v1, 0x0

    .line 4
    invoke-direct {v0, v1}, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl$composedPlaySpeedFlow$1;-><init>(Lkotlin/coroutines/Continuation;)V

    .line 5
    .line 6
    .line 7
    iget-object v1, p0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl;->a:Lkotlinx/coroutines/flow/MutableStateFlow;

    .line 8
    .line 9
    iget-object v2, p0, Lcom/bilibili/player/tangram/basic/PlaySpeedManagerImpl;->b:Lkotlinx/coroutines/flow/MutableStateFlow;

    .line 10
    .line 11
    invoke-static {v1, v2, v0}, Lkotlinx/coroutines/flow/FlowKt;->combine(Lkotlinx/coroutines/flow/Flow;Lkotlinx/coroutines/flow/Flow;Lkotlin/jvm/functions/Function3;)Lkotlinx/coroutines/flow/Flow;

    .line 12
    .line 13
    .line 14
    move-result-object v0

    .line 15
    invoke-static {v0}, Lkotlinx/coroutines/flow/FlowKt;->distinctUntilChanged(Lkotlinx/coroutines/flow/Flow;)Lkotlinx/coroutines/flow/Flow;

    .line 16
    .line 17
    .line 18
    move-result-object v0

    .line 19
    return-object v0
.end method
